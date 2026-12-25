import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { LeadModel } from '../models/lead.js';
import { IndustryModel, ProductModel } from '../models/catalog.js';
import { SettingsModel } from '../models/content.js';
import { notifyLead } from '../services/notify.js';
import { checkCaptcha } from '../services/captcha.js';

export const enquiryRouter = Router();

const text = (max) => z.string().trim().max(max).default('');
const oneLine = (min, max, message) =>
  z.string().trim().min(min, message).max(max).regex(/^[^\r\n\t]*$/, 'Remove line breaks');

const item = z.object({
  productId: z.string().regex(/^[a-f0-9]{24}$/).optional().or(z.literal('')),
  productName: oneLine(2, 120, 'Choose or type a product'),
  pillar: text(80),
  application: text(80),
  quantity: z.coerce.number().positive('Enter a quantity').max(1_000_000),
  unit: z.enum(['g', 'kg', 'mt']),
  form: text(80),
  mesh: text(80),
  purity: text(80),
  moisture: text(80),
  keySpec: text(200),
  certifications: z.array(z.string().trim().max(60)).max(20).default([]),
  packaging: text(150),
  notes: text(600),
});

export const enquiry = z
  .object({
    orderType: z.enum(['bulk', 'sample']),
    items: z.array(item).min(1).max(10),
    contact: z.object({
      name: oneLine(2, 80, 'Enter your name'),
      company: oneLine(2, 100, 'Enter your company'),
      phone: z
        .string()
        .trim()
        .regex(/^\+[\d\s().-]{7,24}$/, 'Start with + and your country code')
        .refine((v) => v.replace(/\D/g, '').length >= 8 && v.replace(/\D/g, '').length <= 15, 'Check the number'),
      email: z.email('Enter a valid email').max(120),
    }),
    turnstileToken: z.string().max(4000).default(''),
    website: z.string().max(200).default(''), // honeypot
  })
  .superRefine((v, ctx) => {
    v.items.forEach((i, n) => {
      const bad = (message) => ctx.addIssue({ code: 'custom', path: ['items', n, 'quantity'], message });
      if (v.orderType === 'sample' && (i.unit !== 'g' || i.quantity < 100 || i.quantity > 500)) bad('Samples are 100 g to 500 g');
      if (v.orderType === 'bulk' && i.unit === 'g') bad('Bulk orders are in kg or metric tons');
    });
  });

enquiryRouter.post(
  '/',
  rateLimit({
    windowMs: 10 * 60 * 1000,
    limit: Number(process.env.ENQUIRY_RATE_LIMIT || 5),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many enquiries from this connection. Try again in a few minutes or email us.' },
  }),
  async (req, res) => {
    if (req.body?.website) return res.status(201).json({ ok: true }); // bot
    const data = enquiry.parse(req.body);
    const captcha = await checkCaptcha(data.turnstileToken, req.ip || '');
    if (captcha === 'rejected') return res.status(400).json({ error: 'Please complete the security check and try again' });

    // Catalogue names come from the database, not from the browser.
    const ids = data.items.map((i) => i.productId).filter(Boolean) ;
    const [products, industries] = await Promise.all([
      ProductModel.find({ _id: { $in: ids }, published: true }).select('name').lean(),
      IndustryModel.find().select('name').lean(),
      SettingsModel.exists({}),
    ]);
    const names = new Map(products.map((p) => [String(p._id), p.name]));
    const applications = new Set(industries.map((i) => i.name));

    const lead = await LeadModel.create({
      orderType: data.orderType,
      contact: data.contact,
      captcha,
      items: data.items.map(({ productId, ...i }) => {
        const known = productId ? names.get(productId) : undefined;
        return {
          ...i,
          product: known ? productId : undefined,
          productName: known || i.productName,
          application: applications.has(i.application) ? i.application : '',
        };
      }),
    });
    res.status(201).json({ ok: true });
    void notifyLead(String(lead._id)); // after the response: a failed message never loses the lead
  },
);
