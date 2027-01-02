import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../env.js';
import { sameOrigin } from '../middleware/auth.js';
import { USER_COOKIE, currentUser, profile, requireUser, signUser, userCookie } from '../middleware/user.js';
import { CartEventModel, CartModel, OrderModel, UserModel } from '../models/commerce.js';
import { sendOtp, verifyOtp } from '../services/otp.js';
import { createOrder, evaluateCoupon, priceLines, restock, totals, } from '../services/orders.js';
import { bustCache } from '../services/redis.js';
import { ProductModel } from '../models/catalog.js';
import { PackModel } from '../models/commerce.js';
import { LeadModel } from '../models/lead.js';
import { paginate } from '../services/paginate.js';
import { canInvoice, sendInvoice } from '../services/invoice.js';
import { checkoutFor, markPaid, razorpayOn, releaseForUser, validSignature } from '../services/razorpay.js';

export const phone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s().-]/g, ''))
  // A bare 10-digit number is read as an Indian mobile.
  .transform((v) => (/^[6-9]\d{9}$/.test(v) ? `+91${v}` : v))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, 'Enter a mobile number with country code'));

const id = z.string().regex(/^[a-f0-9]{24}$/);
const line = z.object({ packId: id, qty: z.number().int().min(1).max(10000) });
const lines = z.array(line).max(50);

/* ---------- sign in with a one-time code ---------- */
export const authRouter = Router();
authRouter.use(sameOrigin);

const limit = (max) =>
  rateLimit({ windowMs: 15 * 60 * 1000, limit: max, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many attempts. Please wait and try again.' } });

authRouter.post('/otp', limit(env.isProd ? 8 : 100), async (req, res) => {
  const body = z.object({ phone, turnstileToken: z.string().max(4000).default('') }).parse(req.body);
  const devCode = await sendOtp(body.phone);
  res.json({ ok: true, phone: body.phone, ...(devCode ? { devCode } : {}) });
});

authRouter.post('/verify', limit(env.isProd ? 20 : 100), async (req, res) => {
  const body = z.object({ phone, code: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code') }).parse(req.body);
  await verifyOtp(body.phone, body.code);
  // First sign-in registers the number. A number added by the admin is picked up here.
  const user = await UserModel.findOneAndUpdate(
    { phone: body.phone },
    { $set: { lastLoginAt: new Date() }, $setOnInsert: { source: 'self' } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  ).lean();
  if (user.blocked) return res.status(403).json({ error: 'This account is blocked. Please contact us.' });
  res.cookie(USER_COOKIE, signUser(user), { ...userCookie, maxAge: 30 * 86400 * 1000 }).json({ user: profile(user) });
});

authRouter.post('/logout', (_req, res) => res.clearCookie(USER_COOKIE, userCookie).json({ ok: true }));

authRouter.get('/me', async (req, res) => {
  const user = await currentUser(req);
  res.json({ user: user ? profile(user) : null });
});

authRouter.patch('/me', requireUser, async (req, res) => {
  const body = z
    .object({
      name: z.string().trim().min(2, 'Enter your name').max(80),
      company: z.string().trim().max(100).default(''),
      email: z.union([z.literal(''), z.email('Enter a valid email').max(120)]).default(''),
      address: z.string().trim().max(500).default(''),
    })
    .parse(req.body);
  const user = await UserModel.findByIdAndUpdate(res.locals.user._id, { $set: body }, { returnDocument: 'after' }).lean();
  res.json({ user: profile(user) });
});

/* ---------- cart and orders ---------- */
export const shopRouter = Router();
shopRouter.use(sameOrigin);

const priced = async (input) => {
  const items = await priceLines(input, true);
  return { items, ...totals(items) };
};

/** Prices a cart kept in the browser by a visitor who has not signed in. */
shopRouter.post('/quote', async (req, res) => {
  res.json(await priced(z.object({ items: lines }).parse(req.body).items));
});

shopRouter.get('/config', (_req, res) => res.json({ razorpay: razorpayOn() }));

shopRouter.use(requireUser);

const stored = async (userId) => {
  const cart = await CartModel.findOne({ user: userId  }).lean();
  return (cart?.items || []).map((i) => ({ packId: String(i.pack), qty: i.qty }));
};

async function save(userId, next) {
  const before = await stored(userId);
  await CartModel.updateOne({ user: userId  }, { $set: { items: next.map((i) => ({ pack: i.packId, qty: i.qty })) } }, { upsert: true });
  // Record what changed for the admin's history view.
  const old = new Map(before.map((i) => [i.packId, i.qty]));
  const now = new Map(next.map((i) => [i.packId, i.qty]));
  const changed = [...new Set([...old.keys(), ...now.keys()])].filter((k) => old.get(k) !== now.get(k));
  if (changed.length) {
    const named = await priceLines(changed.map((packId) => ({ packId, qty: 1 })), false);
    await CartEventModel.insertMany(
      changed.map((packId) => {
        const l = named.find((x) => x.packId === packId);
        return {
          user: userId,
          action: !old.has(packId) ? 'added' : !now.has(packId) ? 'removed' : 'changed',
          productName: l?.name || 'Unavailable product',
          packLabel: l?.packLabel || '',
          qty: now.get(packId) || 0,
        };
      }),
    );
  }
}

shopRouter.get('/cart', async (_req, res) => res.json(await priced(await stored(res.locals.user._id))));

/** Set one line. qty 0 removes it. */
shopRouter.put('/cart', async (req, res) => {
  const { packId, qty } = z.object({ packId: id, qty: z.number().int().min(0).max(10000) }).parse(req.body);
  const items = await stored(res.locals.user._id);
  const i = items.findIndex((x) => x.packId === packId);
  if (qty === 0) {
    if (i >= 0) items.splice(i, 1);
  } else {
    if (!(await priceLines([{ packId, qty }], true)).length) return res.status(409).json({ error: 'This item is not available' });
    if (i >= 0) items[i].qty = qty;
    else if (items.length >= 50) return res.status(400).json({ error: 'The cart is full' });
    else items.push({ packId, qty });
  }
  await save(res.locals.user._id, items);
  res.json(await priced(items));
});

/** Adds the browser cart to the account cart after sign-in. */
shopRouter.post('/cart/merge', async (req, res) => {
  const incoming = z.object({ items: lines }).parse(req.body).items;
  const items = await stored(res.locals.user._id);
  for (const n of await priceLines(incoming, true)) {
    const found = items.find((x) => x.packId === n.packId);
    if (found) found.qty = Math.min(10000, Math.max(found.qty, n.qty));
    else if (items.length < 50) items.push({ packId: n.packId, qty: n.qty });
  }
  await save(res.locals.user._id, items);
  res.json(await priced(items));
});

shopRouter.post('/coupon/validate', async (req, res) => {
  const { code } = z.object({ code: z.string().trim().min(1, 'Enter a coupon code').max(40) }).parse(req.body);
  const items = await stored(res.locals.user._id);
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty' });
  const lines = await priceLines(items, true);
  const base = totals(lines);
  const { coupon, discount } = await evaluateCoupon(code, base.subtotal);
  const updated = totals(lines, discount);
  res.json({ code: coupon.code, description: coupon.description, type: coupon.type, value: coupon.value, ...updated });
});

shopRouter.post('/orders', limit(env.isProd ? 15 : 100), async (req, res) => {
  const body = z
    .object({
      name: z.string().trim().min(2, 'Enter your name').max(80),
      company: z.string().trim().max(100).default(''),
      address: z.string().trim().min(10, 'Enter the delivery address').max(500),
      note: z.string().trim().max(500).default(''),
      paymentMethod: z.enum(['cod', 'bank', 'razorpay']),
      state: z.string().trim().min(2, 'Choose your state').max(50),
      gstin: z.string().trim().toUpperCase().regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/, 'Check the GSTIN').default(''),
      couponCode: z.string().trim().max(40).default(''),
      requestId: z.uuid(),
    })
    .parse(req.body);
  const user = res.locals.user;
  const online = body.paymentMethod === 'razorpay';
  if (online && !razorpayOn()) return res.status(400).json({ error: 'Online payment is not available' });
  await releaseForUser(user._id, body.requestId);

  // The same requestId means the same attempt: reopen its payment, never make a second order.
  const reply = async (order) => {
    if (order.status === 'Cancelled') return res.status(409).json({ error: 'That payment attempt expired. Please try again.', expired: true });
    const pay = order.paymentMethod === 'razorpay' ? await checkoutFor(order) : null;
    res.status(201).json({ number: order.number, pay });
  };
  const existing = await OrderModel.findOne({ requestId: body.requestId, user: user._id }).lean();
  if (existing) return reply(existing);

  const items = await stored(user._id);
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty' });

  let discount = 0;
  let couponCode = '';
  if (body.couponCode) {
    const lines = await priceLines(items, true);
    const sub = totals(lines).subtotal;
    const resCoupon = await evaluateCoupon(body.couponCode, sub);
    discount = resCoupon.discount;
    couponCode = resCoupon.coupon?.code || '';
  }

  const order = await createOrder({
    lines: items,
    channel: 'online',
    user: String(user._id),
    customer: { name: body.name, phone: user.phone, company: body.company },
    paymentMethod: body.paymentMethod,
    address: body.address,
    note: body.note,
    state: body.state,
    gstin: body.gstin,
    discount,
    couponCode,
    by: 'customer',
    requestId: body.requestId,
  });
  // An online payment keeps the cart until the money arrives.
  if (!online) await CartModel.updateOne({ user: user._id }, { $set: { items: [] } });

  // Persist both primary address and saved addresses array on user dashboard (deduplicated).
  const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const existingAddrs = Array.isArray(user.addresses) ? user.addresses : [];
  const alreadySaved = existingAddrs.some((a) => norm(a.address) === norm(body.address));
  const update = { $set: { name: user.name || body.name, company: body.company, address: body.address } };
  if (!alreadySaved) {
    const label = existingAddrs.length === 0 ? 'Primary' : `Address ${existingAddrs.length + 1}`;
    update.$push = { addresses: { label, address: body.address, state: body.state } };
  }
  await UserModel.updateOne({ _id: user._id }, update);
  await reply(order);
});

shopRouter.get('/orders', async (req, res) => {
  const filter = { user: res.locals.user._id };
  if (typeof req.query.status === 'string' && req.query.status) filter.status = String(req.query.status);
  res.json(await paginate(OrderModel, filter, { ...req.query, limit: 10 }, { createdAt: -1 }));
});

shopRouter.get('/orders/:number', async (req, res) => {
  const order = await OrderModel.findOne({ number: String(req.params.number), user: res.locals.user._id }).select('-requestId').lean();
  return order ? res.json({ ...order, invoice: canInvoice(order) }) : res.status(404).json({ error: 'Not found' });
});

const own = (req, userId) => OrderModel.findOne({ number: String(req.params.number), user: userId  }).lean();

/** "Pay now" for an order whose payment window was closed. */
shopRouter.post('/orders/:number/pay', async (req, res) => {
  const order = await own(req, res.locals.user._id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  if (order.paymentMethod !== 'razorpay' || order.status === 'Cancelled' || !razorpayOn()) return res.status(409).json({ error: 'This order cannot be paid online' });
  res.json({ number: order.number, pay: await checkoutFor(order) });
});

shopRouter.post('/orders/:number/verify', async (req, res) => {
  const body = z
    .object({ razorpay_payment_id: z.string().max(60), razorpay_order_id: z.string().max(60), razorpay_signature: z.string().max(200) })
    .parse(req.body);
  const order = await own(req, res.locals.user._id);
  if (!order || order.razorpayOrderId !== body.razorpay_order_id || !validSignature(`${body.razorpay_order_id}|${body.razorpay_payment_id}`, body.razorpay_signature, env.razorpay.keySecret)) {
    return res.status(400).json({ error: 'We could not verify this payment' });
  }
  await markPaid(body.razorpay_order_id, body.razorpay_payment_id);
  res.json({ ok: true });
});

shopRouter.get('/orders/:number/invoice', async (req, res) => {
  const order = await own(req, res.locals.user._id);
  return order ? sendInvoice(res, order) : res.status(404).json({ error: 'Not found' });
});

/* ---------- customer dashboard ---------- */
/** Enquiries sent with this account's verified mobile number, however it was typed. */
const ownLeads = (user) => {
  const digits = user.phone.slice(1).split('').join('[\\s().-]*');
  const local = user.phone.startsWith('+91') ? `|${user.phone.slice(3).split('').join('[\\s().-]*')}` : '';
  return { 'contact.phone': new RegExp(`^\\s*(\\+?${digits}${local})\\s*$`) };
};

shopRouter.get('/overview', async (_req, res) => {
  const user = res.locals.user;
  const [all, recent, enquiries] = await Promise.all([
    OrderModel.find({ user: user._id }).select('status total paymentStatus').lean(),
    OrderModel.find({ user: user._id }).sort({ createdAt: -1 }).limit(3).select('number status total createdAt items').lean(),
    LeadModel.countDocuments(ownLeads(user)),
  ]);
  res.json({
    orders: all.length,
    open: all.filter((o) => ['Placed', 'Confirmed', 'Packed', 'Shipped'].includes(o.status)).length,
    delivered: all.filter((o) => o.status === 'Delivered').length,
    spent: all.filter((o) => o.status !== 'Cancelled' && (o.paymentStatus === 'paid' || o.status === 'Delivered')).reduce((s, o) => s + o.total, 0),
    saved: user.wishlist?.length || 0,
    enquiries,
    recent,
  });
});

shopRouter.get('/enquiries', async (_req, res) => {
  const rows = await LeadModel.find(ownLeads(res.locals.user)).sort({ createdAt: -1 }).limit(50).select('orderType status createdAt items.productName items.quantity items.unit').lean();
  res.json(rows);
});

async function wishlist(userId) {
  const user = await UserModel.findById(userId).select('wishlist').lean();
  const products = await ProductModel.find({ _id: { $in: user.wishlist || [] }, published: true })
    .populate({ path: 'category', select: 'name image slug pillar', populate: { path: 'pillar', select: 'image slug' } })
    .lean();
  const packs = await PackModel.find({ product: { $in: products.map((p) => p._id) }, active: true, price: { $gt: 0 } }).sort({ price: 1 }).lean();
  return products.map((p) => ({
    id: String(p._id),
    name: p.name,
    slug: p.slug,
    image: [p.images?.[0], p.category?.image, p.category?.pillar?.image].find((i) => i?.url) || null,
    fromPrice: p.inShop ? packs.find((k) => String(k.product) === String(p._id))?.price : undefined,
  }));
}

shopRouter.get('/wishlist', async (_req, res) => res.json(await wishlist(res.locals.user._id)));

shopRouter.put('/wishlist', async (req, res) => {
  const { slug, on } = z.object({ slug: z.string().max(120), on: z.boolean() }).parse(req.body);
  const product = await ProductModel.findOne({ slug, published: true }).select('_id').lean();
  if (!product) return res.status(404).json({ error: 'Not found' });
  if (on && (res.locals.user.wishlist?.length || 0) >= 100) return res.status(400).json({ error: 'Your saved list is full' });
  await UserModel.updateOne({ _id: res.locals.user._id }, on ? { $addToSet: { wishlist: product._id } } : { $pull: { wishlist: product._id } });
  res.json(await wishlist(res.locals.user._id));
});

const addresses = async (userId) => (await UserModel.findById(userId).select('addresses').lean()).addresses || [];

shopRouter.get('/addresses', async (_req, res) => res.json(await addresses(res.locals.user._id)));

shopRouter.post('/addresses', async (req, res) => {
  const body = z
    .object({ label: z.string().trim().min(1, 'Name this address').max(40), address: z.string().trim().min(10, 'Enter the full address').max(500), state: z.string().trim().min(2, 'Choose the state').max(50) })
    .parse(req.body);
  if ((await addresses(res.locals.user._id)).length >= 10) return res.status(400).json({ error: 'You can save 10 addresses' });
  await UserModel.updateOne({ _id: res.locals.user._id }, { $push: { addresses: body } });
  res.json(await addresses(res.locals.user._id));
});

shopRouter.delete('/addresses/:id', async (req, res) => {
  await UserModel.updateOne({ _id: res.locals.user._id }, { $pull: { addresses: { _id: id.parse(req.params.id) } } });
  res.json(await addresses(res.locals.user._id));
});

/** A customer can cancel only before we confirm the order and before money is received. */
shopRouter.post('/orders/:number/cancel', async (req, res) => {
  const user = res.locals.user;
  const order = await own(req, user._id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  // Matching on status and payment means stock is returned once.
  const r = await OrderModel.updateOne(
    { _id: order._id, status: 'Placed', paymentStatus: 'unpaid' },
    { $set: { status: 'Cancelled' }, $push: { history: { status: 'Cancelled', by: 'customer', at: new Date() } } },
  );
  if (!r.modifiedCount) return res.status(409).json({ error: 'This order can no longer be cancelled here. Please contact us.' });
  await restock(order.items);
  await bustCache();
  res.json({ ok: true });
});

/** Puts the items of an old order back in the cart, at today's prices. */
shopRouter.post('/orders/:number/reorder', async (req, res) => {
  const userId = res.locals.user._id;
  const order = await own(req, userId);
  if (!order) return res.status(404).json({ error: 'Not found' });
  const items = await stored(userId);
  const available = await priceLines(order.items.map((i) => ({ packId: String(i.pack), qty: i.qty })), true);
  if (!available.length) return res.status(409).json({ error: 'These items are no longer available' });
  for (const n of available) {
    const found = items.find((x) => x.packId === n.packId);
    if (found) found.qty = Math.min(10000, found.qty + n.qty);
    else if (items.length < 50) items.push({ packId: n.packId, qty: n.qty });
  }
  await save(userId, items);
  res.json(await priced(items));
});
