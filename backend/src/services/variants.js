import { z } from 'zod';
import { ProductModel } from '../models/catalog.js';
import { PackModel } from '../models/commerce.js';

const variant = z.object({
  id: z.string().regex(/^[a-f0-9]{24}$/).optional(),
  options: z.array(z.string().trim().min(1, 'Fill every option').max(40)).min(1).max(3),
  sku: z.string().trim().max(60).default(''),
  price: z.number().min(0).max(100_000_000),
  mrp: z.number().min(0).nullable().default(null),
  stock: z.number().int().min(0).nullable().optional(), // left out = keep the current stock
  image: z.string().trim().max(500).refine((v) => !v || /^(https:\/\/|\/)/.test(v), 'Use an https image address').default(''),
  active: z.boolean().default(true),
});

export const variantsBody = z.object({
  optionNames: z.array(z.string().trim().min(1, 'Name every option').max(30)).min(1).max(3),
  variants: z.array(variant).max(100),
});

export class VariantError extends Error {}

export async function saveVariants(productId, body) {
  const seen = new Set();
  for (const v of body.variants) {
    if (v.options.length !== body.optionNames.length) throw new VariantError('Every variant needs a value for every option');
    const key = v.options.join('|').toLowerCase();
    if (seen.has(key)) throw new VariantError(`Variant listed twice: ${v.options.join(' / ')}`);
    seen.add(key);
  }
  const keep = [];
  for (const { id, stock, ...v } of body.variants) {
    const set = { ...v, label: v.options.join(' / '), ...(stock !== undefined && { stock }) };
    if (id) {
      const r = await PackModel.updateOne({ _id: id, product: productId }, { $set: set });
      if (r.matchedCount) { keep.push(id); continue; }
    }
    keep.push((await PackModel.create({ ...set, product: productId }))._id);
  }
  await PackModel.deleteMany({ product: productId, _id: { $nin: keep  } });
  await ProductModel.updateOne({ _id: productId }, { $set: { optionNames: body.optionNames } });
}

export async function readVariants(productId) {
  const [product, packs] = await Promise.all([
    ProductModel.findById(productId).select('optionNames').lean(),
    PackModel.find({ product: productId }).sort({ createdAt: 1 }).lean(),
  ]);
  if (!product) return null;
  const optionNames = product.optionNames?.length ? product.optionNames : ['Pack size'];
  return {
    optionNames,
    // Pack sizes created before variants have only a label.
    variants: packs.map((p) => ({ id: String(p._id), options: p.options?.length ? p.options : [p.label], sku: p.sku, price: p.price, mrp: p.mrp, stock: p.stock, image: p.image, active: p.active })),
  };
}
