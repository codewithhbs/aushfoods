import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { z } from 'zod';
import { ProductModel } from '../models/catalog.js';
import { LeadModel } from '../models/lead.js';
import { CartEventModel, CartModel, CouponModel, ORDER_STATUSES, OrderModel, PackModel, UserModel } from '../models/commerce.js';
import { sendInvoice } from '../services/invoice.js';
import { revalidateSite } from '../services/revalidate.js';
import { VariantError, readVariants, saveVariants, variantsBody } from '../services/variants.js';
import { createOrder, priceLines, restock, totals } from '../services/orders.js';
import { paginate, search } from '../services/paginate.js';
import { bustCache } from '../services/redis.js';
import { phone } from './shop.js';

/** Mounted inside the admin router, after sign-in has been checked. */
export const commerceAdmin = Router();

const notFound = (res) => res.status(404).json({ error: 'Not found' });
const userBody = z.object({
  phone,
  name: z.string().trim().min(2, 'Enter a name').max(80),
  company: z.string().trim().max(100).default(''),
  email: z.union([z.literal(''), z.email().max(120)]).default(''),
  address: z.string().trim().max(500).default(''),
});

const cartOf = async (userId) => {
  const cart = await CartModel.findOne({ user: userId  }).lean();
  const items = await priceLines((cart?.items || []).map((i) => ({ packId: String(i.pack), qty: i.qty })), false);
  return { items, ...totals(items), updatedAt: cart?.updatedAt };
};

/* ---------- dashboard ---------- */
const IST = 5.5 * 3600_000; // days are counted in Indian time
const dayKey = (d) => new Date(d.getTime() + IST).toISOString().slice(0, 10);

commerceAdmin.get('/dashboard', async (_req, res) => {
  const now = new Date();
  const today = dayKey(now);
  const month = today.slice(0, 7);
  const midnight = new Date(`${today}T00:00:00+05:30`).getTime();
  const from = new Date(Math.min(midnight - 13 * 86_400_000, new Date(`${month}-01T00:00:00+05:30`).getTime()));
  // Money counts once an order is paid, or delivered for cash on delivery.
  const earned = { status: { $ne: 'Cancelled' }, $or: [{ paymentStatus: 'paid' }, { status: 'Delivered' }] };
  const [sales, pending, customers, newLeads, lowStock, recentOrders, recentLeads, byStatus] = await Promise.all([
    OrderModel.find({ ...earned, createdAt: { $gte: from } }).select('total createdAt').lean(),
    OrderModel.countDocuments({ status: { $in: ['Placed', 'Confirmed', 'Packed'] } }),
    UserModel.countDocuments(),
    LeadModel.countDocuments({ status: 'New' }),
    PackModel.find({ active: true, stock: { $ne: null, $lte: 5 } }).sort({ stock: 1 }).limit(8).populate({ path: 'product', select: 'name' }).lean(),
    OrderModel.find().sort({ createdAt: -1 }).limit(6).select('number customer total status createdAt').lean(),
    LeadModel.find().sort({ createdAt: -1 }).limit(5).select('contact status orderType createdAt').lean(),
    Promise.all(ORDER_STATUSES.map(async (status) => ({ status, count: await OrderModel.countDocuments({ status }) }))),
  ]);
  const days = Array.from({ length: 14 }, (_, i) => ({ date: dayKey(new Date(midnight - (13 - i) * 86_400_000)), total: 0, orders: 0 }));
  let monthTotal = 0;
  for (const o of sales) {
    const key = dayKey(o.createdAt);
    if (key.startsWith(month)) monthTotal += o.total;
    const d = days.find((x) => x.date === key);
    if (d) { d.total += o.total; d.orders += 1; }
  }
  res.json({
    today: days[13].total, todayOrders: days[13].orders, month: monthTotal, pending, customers, newLeads, days, byStatus, recentOrders, recentLeads,
    lowStock: lowStock.filter((p) => p.product).map((p) => ({ id: String(p._id), productId: String(p.product._id), name: p.product.name, label: p.label, stock: p.stock })),
  });
});

/* ---------- users ---------- */
commerceAdmin.get('/users', async (req, res) => {
  const filter = {};
  const rx = search(req.query.q);
  if (rx) filter.$or = [{ name: rx }, { phone: rx }, { company: rx }, { email: rx }];
  if (req.query.blocked === 'true' || req.query.blocked === 'false') filter.blocked = req.query.blocked === 'true';
  if (['self', 'admin', 'pos'].includes(String(req.query.source))) filter.source = req.query.source;
  res.json(await paginate(UserModel, filter, req.query, { createdAt: -1 }));
});

commerceAdmin.post('/users', async (req, res) => {
  const body = userBody.parse(req.body);
  if (await UserModel.exists({ phone: body.phone })) return res.status(409).json({ error: 'A user with this number already exists' });
  res.status(201).json(await UserModel.create({ ...body, source: req.query.from === 'pos' ? 'pos' : 'admin' }));
});

/** Everything about one customer on one screen. */
commerceAdmin.get('/users/:id', async (req, res) => {
  const user = isValidObjectId(req.params.id) ? await UserModel.findById(req.params.id).lean() : null;
  if (!user) return notFound(res);
  const [cart, history, orders] = await Promise.all([
    cartOf(user._id),
    paginate(CartEventModel, { user: user._id }, { page: req.query.historyPage, limit: 15 }, { createdAt: -1 }),
    paginate(
      OrderModel,
      { user: user._id, ...(req.query.status ? { status: String(req.query.status) } : {}) },
      { page: req.query.ordersPage, limit: 10 },
      { createdAt: -1 },
    ),
  ]);
  res.json({ user, cart, history, orders });
});

commerceAdmin.patch('/users/:id', async (req, res) => {
  const body = userBody.partial().extend({ blocked: z.boolean().optional() }).parse(req.body);
  const user = await UserModel.findById(req.params.id);
  if (!user) return notFound(res);
  if (body.blocked || (body.phone && body.phone !== user.phone)) user.tokenVersion += 1; // signs them out
  user.set(Object.fromEntries(Object.entries(body).filter(([k]) => k in req.body)));
  await user.save();
  res.json(user);
});

commerceAdmin.delete('/users/:id', async (req, res) => {
  const user = isValidObjectId(req.params.id) ? await UserModel.findById(req.params.id) : null;
  if (!user) return notFound(res);
  await Promise.all([
    CartModel.deleteOne({ user: user._id }),
    CartEventModel.deleteMany({ user: user._id }),
    UserModel.deleteOne({ _id: user._id }),
  ]);
  res.json({ ok: true });
});

/* ---------- carts that have items ---------- */
commerceAdmin.get('/carts', async (req, res) => {
  const filter = { 'items.0': { $exists: true } };
  const rx = search(req.query.q);
  if (rx) filter.user = { $in: (await UserModel.find({ $or: [{ name: rx }, { phone: rx }, { company: rx }] }).select('_id').limit(500).lean()).map((u) => u._id) };
  const data = await paginate(CartModel, filter, req.query, { updatedAt: -1 }, [{ path: 'user', select: 'name phone company' }]);
  const rows = await Promise.all(
    data.rows.map(async (c) => {
      const items = await priceLines(c.items.map((i) => ({ packId: String(i.pack), qty: i.qty })), false);
      return { _id: c._id, user: c.user, updatedAt: c.updatedAt, items: items.map((i) => `${i.name} (${i.packLabel}) x ${i.qty}`), total: totals(items).total };
    }),
  );
  res.json({ ...data, rows });
});

/* ---------- orders ---------- */
commerceAdmin.get('/orders', async (req, res) => {
  const q = req.query;
  const filter = {};
  const rx = search(q.q);
  if (rx) filter.$or = [{ number: rx }, { 'customer.name': rx }, { 'customer.phone': rx }, { 'items.name': rx }];
  if (q.status) filter.status = String(q.status);
  if (q.channel) filter.channel = String(q.channel);
  if (q.payment) filter.paymentStatus = String(q.payment);
  const day = (v, end = false) => {
    const d = typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T${end ? '23:59:59.999' : '00:00:00'}+05:30`) : null;
    return d && !Number.isNaN(d.getTime()) ? d : null;
  };
  const from = day(q.from);
  const to = day(q.to, true);
  if (from || to) filter.createdAt = { ...(from && { $gte: from }), ...(to && { $lte: to }) };
  res.json(await paginate(OrderModel, filter, q, { createdAt: -1 }));
});

commerceAdmin.get('/orders/:id', async (req, res) => {
  const order = isValidObjectId(req.params.id) ? await OrderModel.findById(req.params.id).lean() : null;
  return order ? res.json(order) : notFound(res);
});

commerceAdmin.patch('/orders/:id', async (req, res) => {
  const body = z.object({ status: z.enum(ORDER_STATUSES).optional(), paymentStatus: z.enum(['paid', 'unpaid']).optional() }).parse(req.body);
  const order = await OrderModel.findById(req.params.id).lean();
  if (!order) return notFound(res);
  if (body.paymentStatus) await OrderModel.updateOne({ _id: order._id }, { $set: { paymentStatus: body.paymentStatus } });
  if (body.status && body.status !== order.status) {
    if (order.status === 'Cancelled') return res.status(409).json({ error: 'A cancelled order cannot be reopened' });
    // Matching on the old status means stock is returned once, even on a double click.
    const r = await OrderModel.updateOne(
      { _id: order._id, status: order.status },
      { $set: { status: body.status }, $push: { history: { status: body.status, by: res.locals.admin.email, at: new Date() } } },
    );
    if (r.modifiedCount && body.status === 'Cancelled') {
      await restock(order.items);
      await bustCache();
    }
  }
  res.json(await OrderModel.findById(order._id).lean());
});

commerceAdmin.get('/orders/:id/invoice', async (req, res) => {
  const order = isValidObjectId(req.params.id) ? await OrderModel.findById(req.params.id).lean() : null;
  return order ? sendInvoice(res, order) : notFound(res);
});

/* ---------- product variants ---------- */
commerceAdmin.get('/products/:id/variants', async (req, res) => {
  const data = isValidObjectId(req.params.id) ? await readVariants(req.params.id) : null;
  return data ? res.json(data) : notFound(res);
});

commerceAdmin.put('/products/:id/variants', async (req, res) => {
  const body = variantsBody.parse(req.body);
  if (!isValidObjectId(req.params.id) || !(await ProductModel.exists({ _id: req.params.id }))) return notFound(res);
  try {
    await saveVariants(req.params.id, body);
  } catch (err) {
    if (err instanceof VariantError) return res.status(400).json({ error: err.message });
    throw err;
  }
  void revalidateSite();
  res.json(await readVariants(req.params.id));
});

/* ---------- point of sale ---------- */
commerceAdmin.get('/pos/items', async (req, res) => {
  const rx = search(req.query.q);
  const matching = await ProductModel.find({ published: true, ...(rx ? { name: rx } : {}) }).select('_id').lean();
  const bySku = rx ? [{ sku: rx }] : [];
  const data = await paginate(
    PackModel,
    { active: true, $or: [{ product: { $in: matching.map((p) => p._id) } }, ...bySku] },
    { ...req.query, limit: 12 },
    { product: 1, price: 1 },
    [{ path: 'product', select: 'name taxPercent published' }],
  );
  res.json(data);
});

commerceAdmin.post('/pos/orders', async (req, res) => {
  const body = z
    .object({
      items: z.array(z.object({ packId: z.string().regex(/^[a-f0-9]{24}$/), qty: z.number().int().min(1).max(10000) })).min(1).max(100),
      userId: z.string().regex(/^[a-f0-9]{24}$/).optional(),
      discount: z.number().min(0).max(100_000_000).default(0),
      paymentMethod: z.enum(['cash', 'upi', 'card', 'bank']),
      note: z.string().trim().max(500).default(''),
      requestId: z.uuid(),
    })
    .parse(req.body);
  const user = body.userId ? await UserModel.findById(body.userId).lean() : null;
  if (body.userId && !user) return res.status(400).json({ error: 'Customer not found' });
  const order = await createOrder({
    lines: body.items,
    channel: 'pos',
    discount: body.discount,
    user: user ? String(user._id) : undefined,
    customer: user ? { name: user.name, phone: user.phone, company: user.company } : { name: 'Walk-in customer', phone: '' },
    paymentMethod: body.paymentMethod,
    note: body.note,
    by: res.locals.admin.email,
    requestId: body.requestId,
  });
  res.status(201).json(order);
});

/* ---------- coupons ---------- */
const couponBody = z.object({
  code: z.string().trim().toUpperCase().min(2, 'Enter a coupon code').max(40).regex(/^[A-Z0-9_-]+$/, 'Use letters, numbers, - or _'),
  description: z.string().trim().max(160).default(''),
  type: z.enum(['percent', 'flat']),
  value: z.coerce.number().positive('Enter a positive value'),
  minOrder: z.coerce.number().min(0).default(0),
  maxDiscount: z.union([z.literal(''), z.null(), z.coerce.number().min(0)]).transform((v) => (v === '' || v === null ? null : v)),
  usageLimit: z.union([z.literal(''), z.null(), z.coerce.number().int().min(1)]).transform((v) => (v === '' || v === null ? null : v)),
  expiresAt: z.union([z.literal(''), z.null(), z.string()]).transform((v) => (v ? new Date(v) : null)),
  active: z.boolean().default(true),
});

commerceAdmin.get('/coupons', async (_req, res) => {
  res.json(await CouponModel.find().sort({ createdAt: -1 }).lean());
});

commerceAdmin.post('/coupons', async (req, res) => {
  const body = couponBody.parse(req.body);
  if (body.type === 'percent' && body.value > 100) return res.status(400).json({ error: 'Percentage discount cannot exceed 100%' });
  if (await CouponModel.exists({ code: body.code })) return res.status(409).json({ error: `Coupon ${body.code} already exists` });
  res.status(201).json(await CouponModel.create(body));
});

commerceAdmin.patch('/coupons/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const body = couponBody.partial().parse(req.body);
  const saved = await CouponModel.findByIdAndUpdate(req.params.id, { $set: body }, { returnDocument: 'after', runValidators: true }).lean();
  return saved ? res.json(saved) : notFound(res);
});

commerceAdmin.delete('/coupons/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) return notFound(res);
  const deleted = await CouponModel.findByIdAndDelete(req.params.id);
  return deleted ? res.json({ ok: true }) : notFound(res);
});
