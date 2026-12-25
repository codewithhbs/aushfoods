import { createHmac, timingSafeEqual } from 'crypto';
import { env } from '../env.js';
import { CartEventModel, CartModel, OrderModel } from '../models/commerce.js';
import { OrderError, restock } from './orders.js';
import { bustCache } from './redis.js';

const HOLD_MINUTES = 30;
export const razorpayOn = () => !!(env.razorpay.keyId && env.razorpay.keySecret);

async function call(path, body) {
  const res = await fetch(`${env.razorpay.apiUrl}/v1${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Basic ${Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64')}`,
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Razorpay ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) ;
}

export const paise = (rupees) => Math.round(rupees * 100);

export function validSignature(data, signature, secret) {
  const expected = Buffer.from(createHmac('sha256', secret).update(data).digest('hex'));
  const given = Buffer.from(signature || '');
  return !!secret && given.length === expected.length && timingSafeEqual(given, expected);
}

/** Creates the Razorpay order once and returns what Checkout needs to open. */
export async function checkoutFor(order) {
  if (order.paymentStatus === 'paid') return null;
  let id = order.razorpayOrderId;
  if (!id) {
    try {
      id = (await call('/orders', { amount: paise(order.total), currency: 'INR', receipt: order.number })).id;
    } catch (err) {
      console.warn('[razorpay]', (err).message);
      throw new OrderError('The payment service did not respond. Please try again.');
    }
    await OrderModel.updateOne({ _id: order._id }, { $set: { razorpayOrderId: id } });
  }
  return { keyId: env.razorpay.keyId, orderId: id, amount: paise(order.total), name: order.customer?.name, contact: order.customer?.phone };
}

/** Safe to call more than once: the browser and the webhook both report a payment. */
export async function markPaid(razorpayOrderId, paymentId) {
  const order = await OrderModel.findOne({ razorpayOrderId }).lean();
  if (!order) return null;
  const late = order.status === 'Cancelled';
  const r = await OrderModel.updateOne(
    { _id: order._id, paymentStatus: 'unpaid' },
    {
      $set: { paymentStatus: 'paid', razorpayPaymentId: paymentId, ...(late && { note: `REFUND DUE: paid after the order was cancelled. ${order.note || ''}` }) },
      $push: { history: { status: late ? 'Paid after cancellation' : 'Paid', by: 'razorpay', at: new Date() } },
    },
  );
  if (r.modifiedCount && !late && order.user) {
    // Remove only what was bought; anything added since stays in the cart.
    const bought = order.items.map((i) => i.pack);
    await CartModel.updateOne({ user: order.user }, { $pull: { items: { pack: { $in: bought } } } });
    await CartEventModel.insertMany(order.items.map((i) => ({ user: order.user, action: 'ordered', productName: i.name, packLabel: i.packLabel, qty: i.qty })));
  }
  return order;
}

/**
 * Releases the stock of an unpaid online-payment order. Razorpay is asked first,
 * so a payment whose webhook never arrived is not cancelled.
 */
export async function release(order) {
  if (order.razorpayOrderId) {
    try {
      const { items } = await call(`/orders/${order.razorpayOrderId}/payments`);
      const paid = items.find((p) => p.status === 'captured');
      if (paid) return void (await markPaid(order.razorpayOrderId, paid.id));
      if (items.some((p) => p.status === 'authorized')) return; // waiting for capture
    } catch (err) {
      console.warn('[razorpay]', (err).message);
      return; // try again on the next sweep
    }
  }
  const r = await OrderModel.updateOne(
    { _id: order._id, status: 'Placed', paymentStatus: 'unpaid' },
    { $set: { status: 'Cancelled' }, $push: { history: { status: 'Cancelled', by: 'payment not completed', at: new Date() } } },
  );
  if (r.modifiedCount) {
    await restock(order.items);
    await bustCache();
  }
}

const unpaid = { paymentMethod: 'razorpay' , paymentStatus: 'unpaid' , status: 'Placed'  };

export async function releaseExpired() {
  const old = await OrderModel.find({ ...unpaid, createdAt: { $lt: new Date(Date.now() - HOLD_MINUTES * 60_000) } }).limit(50).lean();
  for (const o of old) await release(o);
}

/** A customer's abandoned attempts must not hold stock against their next one. */
export async function releaseForUser(userId, exceptRequestId) {
  const old = await OrderModel.find({ ...unpaid, user: userId , requestId: { $ne: exceptRequestId } }).limit(10).lean();
  for (const o of old) await release(o);
}
