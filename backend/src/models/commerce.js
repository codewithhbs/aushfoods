import { Schema, model } from 'mongoose';

const ref = (name) => ({ type: Schema.Types.ObjectId, ref: name });

/** A sellable pack size of a product, e.g. "1 kg". Stock is changed atomically here. */
const Pack = new Schema(
  {
    product: { ...ref('Product'), required: true, index: true },
    label: { type: String, required: true, trim: true },
    options: { type: [String], default: [] }, // same order as product.optionNames
    mrp: { type: Number, default: null },
    image: { type: String, default: '' },
    sku: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: null }, // null = not tracked
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const User = new Schema(
  {
    phone: { type: String, required: true, unique: true }, // E.164, e.g. +919812345678
    name: { type: String, default: '' },
    company: { type: String, default: '' },
    email: { type: String, default: '' },
    address: { type: String, default: '' },
    addresses: { type: [new Schema({ label: String, address: String, state: String })], default: [] },
    wishlist: [ref('Product')],
    blocked: { type: Boolean, default: false },
    source: { type: String, enum: ['self', 'admin', 'pos'], default: 'self' },
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: Date,
  },
  { timestamps: true },
);

const Cart = new Schema(
  {
    user: { ...ref('User'), required: true, unique: true },
    items: { type: [new Schema({ pack: { ...ref('Pack'), required: true }, qty: { type: Number, required: true, min: 1 } }, { _id: false })], default: [] },
  },
  { timestamps: true },
);

const CartEvent = new Schema(
  {
    user: { ...ref('User'), required: true, index: true },
    action: { type: String, enum: ['added', 'changed', 'removed', 'cleared', 'ordered'], required: true },
    productName: { type: String, default: '' },
    packLabel: { type: String, default: '' },
    qty: { type: Number, default: 0 },
  },
  { timestamps: true },
);
CartEvent.index({ user: 1, createdAt: -1 });

const Line = new Schema(
  {
    product: ref('Product'),
    pack: ref('Pack'),
    name: String,
    packLabel: String,
    price: Number,
    qty: Number,
    taxPercent: Number,
    hsn: String,
    total: Number, // price x qty, before discount and tax
  },
  { _id: false },
);

export const ORDER_STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'] ;

const Order = new Schema(
  {
    number: { type: String, required: true, unique: true },
    user: { ...ref('User'), index: true }, // empty for walk-in POS sales
    customer: { name: String, phone: String, company: String },
    channel: { type: String, enum: ['online', 'pos'], required: true },
    items: { type: [Line], required: true },
    subtotal: Number,
    discount: { type: Number, default: 0 },
    couponCode: { type: String, default: '' },
    tax: { type: Number, default: 0 },
    total: Number,
    paymentMethod: { type: String, enum: ['cod', 'bank', 'razorpay', 'cash', 'upi', 'card'], required: true },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    status: { type: String, enum: ORDER_STATUSES, default: 'Placed', index: true },
    history: [new Schema({ status: String, by: String, at: { type: Date, default: Date.now } }, { _id: false })],
    address: { type: String, default: '' },
    note: { type: String, default: '' },
    requestId: { type: String },
    state: { type: String, default: '' }, // place of supply
    gstin: { type: String, default: '' }, // buyer's, optional
    invoiceNo: String,
    invoiceDate: Date,
    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: String, // stops a double click creating two orders
  },
  { timestamps: true },
);
Order.index({ createdAt: -1 });
Order.index({ requestId: 1 }, { unique: true, sparse: true });

// Sign-in codes live in the database, so sign-in does not depend on Redis.
const Otp = new Schema({
  phone: { type: String, required: true, unique: true },
  hash: { type: String, default: '' },
  tries: { type: Number, default: 0 },
  expiresAt: Date,
  sentAt: Date,
  windowStart: Date,
  count: { type: Number, default: 0 },
  purgeAt: { type: Date, expires: 0 },
});

const Counter = new Schema({ _id: String, value: { type: Number, default: 0 } });

const Coupon = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, default: '', trim: true },
    type: { type: String, enum: ['percent', 'flat'], default: 'percent' },
    value: { type: Number, required: true, min: 0 },
    minOrder: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: null },
    usageLimit: { type: Number, default: null },
    usedCount: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, default: null },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const PackModel = model('Pack', Pack);
export const UserModel = model('User', User);
export const CartModel = model('Cart', Cart);
export const CartEventModel = model('CartEvent', CartEvent);
export const OrderModel = model('Order', Order);
export const OtpModel = model('Otp', Otp);
export const CounterModel = model('Counter', Counter);
export const CouponModel = model('Coupon', Coupon);
