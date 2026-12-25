import { CartEventModel, CounterModel, OrderModel, PackModel } from '../models/commerce.js';
import { bustCache } from './redis.js';

export class OrderError extends Error {
  status = 409;
}

export const money = (n) => Math.round(n * 100) / 100;

/** Price lines from the database. The browser never supplies a price. */
export async function priceLines(input, online) {
  const packs = await PackModel.find({ _id: { $in: input.map((i) => i.packId) }, active: true })
    .populate({ path: 'product', select: 'name slug images category inShop published taxPercent hsn', populate: { path: 'category', select: 'image pillar', populate: { path: 'pillar', select: 'image' } } })
    .lean();
  const byId = new Map(packs.map((p) => [String(p._id), p]));
  return input.flatMap(({ packId, qty }) => {
    const pack = byId.get(packId);
    if (!pack?.product || !pack.product.published || (online && !pack.product.inShop) || (online && pack.price <= 0)) return [];
    return [{
      packId,
      product: pack.product._id,
      pack: pack._id,
      slug: pack.product.slug,
      image: pack.image ? { url: pack.image } : [pack.product.images?.[0], pack.product.category?.image, pack.product.category?.pillar?.image].find((i) => i?.url) || null,
      name: pack.product.name,
      packLabel: pack.label,
      price: pack.price,
      stock: pack.stock ,
      qty,
      taxPercent: pack.product.taxPercent || 0,
      hsn: pack.product.hsn || '',
      total: money(pack.price * qty),
    }];
  });
}

export function totals(lines, discount = 0) {
  const subtotal = money(lines.reduce((s, l) => s + l.total, 0));
  const off = money(Math.min(Math.max(discount, 0), subtotal));
  // The discount is spread over the lines before tax.
  const ratio = subtotal ? (subtotal - off) / subtotal : 0;
  const tax = money(lines.reduce((s, l) => s + (l.total * ratio * l.taxPercent) / 100, 0));
  return { subtotal, discount: off, tax, total: money(subtotal - off + tax) };
}

export async function restock(items) {
  await Promise.all(items.map((i) => PackModel.updateOne({ _id: i.pack , stock: { $ne: null } }, { $inc: { stock: i.qty || 0 } })));
}

async function nextNumber() {
  const c = await CounterModel.findOneAndUpdate({ _id: 'order' }, { $inc: { value: 1 } }, { upsert: true, returnDocument: 'after' }).lean();
  return `AF-${String(c.value).padStart(6, '0')}`;
}

export async function createOrder(o) {
  const existing = await OrderModel.findOne({ requestId: o.requestId }).lean();
  if (existing) return existing;

  // Merge repeated packs so stock is checked against the full quantity.
  const merged = new Map();
  o.lines.forEach((l) => merged.set(l.packId, (merged.get(l.packId) || 0) + l.qty));
  const lines = await priceLines([...merged].map(([packId, qty]) => ({ packId, qty })), o.channel === 'online');
  if (!lines.length || lines.length !== merged.size) throw new OrderError('Some items are no longer available. Please check your cart.');

  const taken = [];
  try {
    for (const l of lines) {
      if (l.stock === null) continue;
      const r = await PackModel.updateOne({ _id: l.pack, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
      if (!r.modifiedCount) throw new OrderError(`Not enough stock of ${l.name}, ${l.packLabel}`);
      taken.push({ pack: l.pack, qty: l.qty });
    }
    const pos = o.channel === 'pos';
    const status = pos ? 'Delivered' : 'Placed';
    const order = await OrderModel.create({
      number: await nextNumber(),
      user: o.user,
      customer: o.customer,
      channel: o.channel,
      items: lines,
      ...totals(lines, o.discount),
      paymentMethod: o.paymentMethod,
      paymentStatus: pos ? 'paid' : 'unpaid',
      status,
      history: [{ status, by: o.by }],
      address: o.address,
      note: o.note,
      state: o.state,
      gstin: o.gstin,
      requestId: o.requestId,
    });
    if (o.user && o.paymentMethod !== 'razorpay') await CartEventModel.insertMany(lines.map((l) => ({ user: o.user, action: 'ordered', productName: l.name, packLabel: l.packLabel, qty: l.qty })));
    await bustCache(); // stock changed
    return order.toObject();
  } catch (err) {
    await restock(taken);
    if ((err)?.code === 11000) {
      const dup = await OrderModel.findOne({ requestId: o.requestId }).lean();
      if (dup) return dup;
    }
    throw err;
  }
}
