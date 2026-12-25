import { Schema, model, } from 'mongoose';
import { specShape } from './catalog.js';

const Item = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product' }, // empty for unlisted products
    productName: { type: String, required: true },
    pillar: { type: String, default: '' },
    application: { type: String, default: '' },
    quantity: { type: Number, required: true },
    unit: { type: String, enum: ['g', 'kg', 'mt'], required: true },
    ...specShape,
    certifications: { type: [String], default: [] },
    packaging: { type: String, default: '' },
    notes: { type: String, default: '' },
  },
  { _id: false },
);

const Delivery = new Schema(
  {
    status: { type: String, enum: ['pending', 'sent', 'failed', 'skipped'], default: 'pending' },
    error: { type: String, default: '' },
    at: { type: Date },
  },
  { _id: false },
);
const delivery = { type: Delivery, default: () => ({}) };

const Lead = new Schema(
  {
    orderType: { type: String, enum: ['bulk', 'sample'], required: true },
    items: { type: [Item], required: true },
    contact: {
      name: { type: String, required: true },
      company: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
    },
    status: { type: String, enum: ['New', 'Contacted', 'Quoted', 'Won', 'Lost'], default: 'New', index: true },
    notes: { type: String, default: '' },
    captcha: { type: String, enum: ['verified', 'unverified', 'disabled'], default: 'disabled' },
    notifications: {
      whatsappLead: delivery,
      whatsappFactory: delivery,
      adminEmail: delivery,
      buyerEmail: delivery,
    },
  },
  { timestamps: true },
);

export const LeadModel = model('Lead', Lead);
