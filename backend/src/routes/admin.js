import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { isValidObjectId, } from 'mongoose';
import { z } from 'zod';
import { env } from '../env.js';
import { COOKIE, requireAdmin, sameOrigin } from '../middleware/auth.js';
import { AdminUserModel } from '../models/admin.js';
import { CategoryModel, IndustryModel, PillarModel, ProductModel } from '../models/catalog.js';
import { FaqModel, PageModel, PostModel, RedirectModel, SettingsModel } from '../models/content.js';
import { LeadModel } from '../models/lead.js';
import { factoryMessage, unitLabel } from '../services/blind.js';
import { CHANNELS, leadText, notifyLead } from '../services/notify.js';
import { storageReady, storeImage } from '../services/storage.js';
import { revalidateSite } from '../services/revalidate.js';
import { PackModel } from '../models/commerce.js';
import { paginate, search } from '../services/paginate.js';
import { commerceAdmin } from './adminCommerce.js';

export const adminRouter = Router();
adminRouter.use(sameOrigin);

const cookieOptions = { httpOnly: true, secure: env.isProd, sameSite: 'strict' , path: '/' };

adminRouter.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true, message: { error: 'Too many attempts. Wait 15 minutes.' } }), async (req, res) => {
  const { email, password } = z.object({ email: z.email(), password: z.string().min(1).max(200) }).parse(req.body);
  const user = await AdminUserModel.findOne({ email: email.toLowerCase() });
  // Compare even when the user is unknown so timing does not reveal which emails exist.
  const ok = await bcrypt.compare(password, user?.passwordHash || '$2b$12$feQfZYxewl9XAu79yhDpouYQTmtGjpZNcoPDJxY/wb7pxgv/7O5Mq');
  if (!user || !ok) return res.status(401).json({ error: 'Wrong email or password' });
  const token = jwt.sign({ sub: String(user._id), v: user.tokenVersion }, env.jwtSecret, { expiresIn: '12h' });
  res.cookie(COOKIE, token, { ...cookieOptions, maxAge: 12 * 3600 * 1000 }).json({ email: user.email });
});

adminRouter.post('/logout', (_req, res) => res.clearCookie(COOKIE, cookieOptions).json({ ok: true }));

adminRouter.use(requireAdmin);
adminRouter.get('/me', (_req, res) => res.json(res.locals.admin));

/* ---------- settings ---------- */
adminRouter.get('/settings', async (_req, res) => {
  res.json((await SettingsModel.findOne().lean()) || {});
});

adminRouter.put('/settings', async (req, res) => {
  const { _id, singleton, createdAt, updatedAt, __v, ...body } = req.body || {};
  if (body.ga4Id && !/^G-[A-Z0-9]+$/.test(body.ga4Id)) return res.status(400).json({ error: 'GA4 ID looks like G-XXXXXXX' });
  for (const s of body.socials || []) {
    if (s.url && !/^https?:\/\//.test(s.url)) return res.status(400).json({ error: 'Social links must start with https://' });
  }
  const saved = await SettingsModel.findOneAndUpdate({ singleton: 'site' }, { $set: body }, { new: true, upsert: true, runValidators: true });
  void revalidateSite();
  res.json(saved);
});

/* ---------- image upload ---------- */
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1 } });

adminRouter.post('/upload', upload.single('file'), async (req, res) => {
  console.log('\n========== IMAGE UPLOAD ==========');

  // Check R2 configuration
  const isR2Ready = storageReady();

  console.log(
    isR2Ready
      ? '✅ Cloudflare R2: CONFIGURED'
      : '❌ Cloudflare R2: NOT CONFIGURED'
  );

  if (!isR2Ready) {
    console.log('⚠️ Please check R2 environment variables in backend/.env');
    return res.status(400).json({
      error: 'Cloudflare R2s is not configured. Fill the R2_ values in backend/.env, or paste an image URL.'
    });
  }

  // Check uploaded file
  if (!req.file) {
    console.log('❌ No file received');
    return res.status(400).json({
      error: 'No file uploaded'
    });
  }

  console.log('📁 File Name:', req.file.originalname);
  console.log('📦 File Size:', (req.file.size / 1024 / 1024).toFixed(2), 'MB');
  console.log('🖼️ MIME Type:', req.file.mimetype);

  if (!/^image\/(jpeg|png|webp|avif)$/.test(req.file.mimetype)) {
    console.log('❌ Invalid image format:', req.file.mimetype);
    return res.status(400).json({
      error: 'Upload a JPG, PNG, WebP or AVIF up to 8 MB'
    });
  }

  try {
    console.log('⏳ Uploading image to Cloudflare R2...');

    const result = await storeImage(req.file.buffer);

    console.log('✅ IMAGE UPLOADED SUCCESSFULLY');
    console.log('🔗 Image URL:', result.url || result);

    console.log('=================================\n');

    return res.json(result);

  } catch (err) {
    console.error('❌ R2 UPLOAD FAILED:', err);
    console.error('Error Message:', err.message);

    console.log('=================================\n');

    return res.status(502).json({
      error: 'Upload failed. Check the R2 settings and that the file is a real image.'
    });
  }
});

/* ---------- leads ---------- */
function leadQuery(q) {
  const filter = {};
  if (typeof q.status === 'string' && q.status) filter.status = q.status;
  if (q.type === 'bulk' || q.type === 'sample') filter.orderType = q.type;
  if (typeof q.q === 'string' && q.q.trim()) {
    const rx = new RegExp(q.q.trim().slice(0, 80).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = ['contact.name', 'contact.company', 'contact.email', 'items.productName'].map((f) => ({ [f]: rx }));
  }
  return filter;
}

adminRouter.get('/leads', async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const filter = leadQuery(req.query);
  const [rows, total] = await Promise.all([
    LeadModel.find(filter).sort({ createdAt: -1 }).skip((page - 1) * 30).limit(30).lean(),
    LeadModel.countDocuments(filter),
  ]);
  res.json({ rows, total, pages: Math.max(1, Math.ceil(total / 30)) });
});

// Quote every cell and defuse spreadsheet formulas.
const cell = (v) => {
  let s = String(v ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
};

adminRouter.get('/leads/export.csv', async (req, res) => {
  const leads = await LeadModel.find(leadQuery(req.query)).sort({ createdAt: -1 }).lean();
  const head = ['Date', 'Status', 'Type', 'Name', 'Company', 'WhatsApp', 'Email', 'Product', 'Quantity', 'Unit', 'Application', 'Form', 'Mesh', 'Purity', 'Moisture', 'Key spec', 'Certifications', 'Packaging', 'Buyer notes', 'Admin notes'];
  const rows = leads.flatMap((l) =>
    l.items.map((i) =>
      [l.createdAt.toISOString(), l.status, l.orderType, l.contact.name, l.contact.company, l.contact.phone, l.contact.email, i.productName, i.quantity, unitLabel(i.unit), i.application, i.form, i.mesh, i.purity, i.moisture, i.keySpec, i.certifications.join('; '), i.packaging, i.notes, l.notes].map(cell).join(','),
    ),
  );
  res.type('text/csv; charset=utf-8').attachment('aushfoods-leads.csv').send('\uFEFF' + [head.map(cell).join(','), ...rows].join('\r\n'));
});

async function leadDetail(id) {
  if (!isValidObjectId(id)) return null;
  const lead = await LeadModel.findById(id).lean();
  return lead && { ...lead, leadMessage: leadText(lead), factoryMessages: lead.items.map((i) => factoryMessage(i, lead.contact)) };
}

adminRouter.get('/leads/:id', async (req, res) => {
  const lead = await leadDetail(String(req.params.id));
  return lead ? res.json(lead) : res.status(404).json({ error: 'Not found' });
});

adminRouter.patch('/leads/:id', async (req, res) => {
  const body = z.object({ status: z.enum(['New', 'Contacted', 'Quoted', 'Won', 'Lost']).optional(), notes: z.string().max(5000).optional() }).parse(req.body);
  await LeadModel.updateOne({ _id: req.params.id }, { $set: body });
  res.json(await leadDetail(String(req.params.id)));
});

adminRouter.post('/leads/:id/resend', async (req, res) => {
  const { channels } = z.object({ channels: z.array(z.enum(['whatsappLead', 'whatsappFactory', 'adminEmail', 'buyerEmail'])).min(1) }).parse(req.body);
  await notifyLead(String(req.params.id), CHANNELS.filter((c) => channels.includes(c)));
  res.json(await leadDetail(String(req.params.id)));
});

adminRouter.use(commerceAdmin);

/* ---------- content CRUD ---------- */

const resources = {
  pillars: { model: PillarModel, sort: { order: 1 }, search: ['name', 'slug'], filters: ['published'] },
  categories: { model: CategoryModel, sort: { order: 1 }, search: ['name', 'slug'], filters: ['published', 'pillar'] },
  products: { model: ProductModel, sort: { name: 1 }, search: ['name', 'slug'], filters: ['published', 'category', 'inShop'] },
  packs: { model: PackModel, sort: { updatedAt: -1 }, search: ['label', 'sku'], filters: ['active', 'product'] },
  industries: { model: IndustryModel, sort: { order: 1 }, search: ['name', 'slug'], filters: ['published'] },
  posts: { model: PostModel, sort: { publishedAt: -1 }, search: ['title', 'slug'], filters: ['published'] },
  faqs: { model: FaqModel, sort: { order: 1 }, search: ['question'], filters: ['published'] },
  pages: { model: PageModel, sort: { title: 1 }, search: ['title', 'key'] },
};

/** Public paths for every slugged document, keyed by id. Used to create 301s. */
async function pathMap() {
  const [pillars, categories, products, industries, posts] = await Promise.all(
    [PillarModel, CategoryModel, ProductModel, IndustryModel, PostModel].map((m) => m.find().select('slug pillar category').lean()),
  );
  const map = new Map();
  const put = (d, path) => map.set(String(d._id), path);
  pillars.forEach((p) => put(p, `/food-ingredients/${p.slug}`));
  categories.forEach((c) => put(c, `${map.get(String(c.pillar))}/${c.slug}`));
  products.forEach((p) => put(p, `${map.get(String(p.category))}/${p.slug}`));
  industries.forEach((i) => put(i, `/industries/${i.slug}`));
  posts.forEach((p) => put(p, `/blog/${p.slug}`));
  products.forEach((p) => map.set(`shop:${p._id}`, `/shop/${p.slug}`));
  return map;
}

async function recordRedirects(before) {
  const after = await pathMap();
  for (const [id, from] of before) {
    const to = after.get(id);
    if (!to || to === from) continue;
    await RedirectModel.deleteMany({ from: to }); // the new address is live again
    await RedirectModel.updateMany({ to: from }, { $set: { to } }); // no chains
    await RedirectModel.updateOne({ from }, { $set: { to } }, { upsert: true });
  }
}

const clean = (body) => {
  const { _id, createdAt, updatedAt, __v, ...rest } = body || {};
  return rest;
};

adminRouter.use('/:resource', (req, res, next) => {
  const r = resources[String(req.params.resource)];
  if (!r) return res.status(404).json({ error: 'Not found' });
  res.locals.r = r;
  next();
});

/** ?all=1 returns every record (for dropdowns); otherwise a filtered page. */
adminRouter.get('/:resource', async (req, res) => {
  const { model, sort, search: fields, filters = [] } = res.locals.r ;
  const resource = String(req.params.resource);
  const populate = resource === 'packs' ? [{ path: 'product', select: 'name' }] : [];
  if (req.query.all === '1') return res.json(await model.find().sort(sort).lean());
  const filter = {};
  const rx = search(req.query.q);
  if (rx) {
    const or = fields.map((f) => ({ [f]: rx }));
    if (resource === 'packs') or.push({ product: { $in: (await ProductModel.find({ name: rx }).select('_id').lean()).map((p) => p._id) } });
    filter.$or = or;
  }
  for (const f of filters) {
    const v = req.query[f];
    if (v === 'true') filter[f] = true;
    else if (v === 'false') filter[f] = false;
    else if (typeof v === 'string' && isValidObjectId(v)) filter[f] = v;
  }
  if (resource === 'packs' && req.query.level === 'out') filter.stock = 0;
  if (resource === 'packs' && req.query.level === 'low') filter.stock = { $gt: 0, $lte: 10 };
  res.json(await paginate(model, filter, req.query, sort, populate));
});

adminRouter.get('/:resource/:id', async (req, res) => {
  const doc = isValidObjectId(req.params.id) ? await res.locals.r.model.findById(req.params.id).lean() : null;
  return doc ? res.json(doc) : res.status(404).json({ error: 'Not found' });
});

adminRouter.post('/:resource', async (req, res) => {
  const doc = await res.locals.r.model.create(clean(req.body));
  await RedirectModel.deleteMany({ from: (await pathMap()).get(String(doc._id)) });
  void revalidateSite();
  res.status(201).json(doc);
});

adminRouter.put('/:resource/:id', async (req, res) => {
  const doc = await res.locals.r.model.findById(req.params.id);
  if (!doc) return res.status(404).json({ error: 'Not found' });
  const before = await pathMap();
  const body = clean(req.body);
  if (req.params.resource === 'products') delete body.optionNames; // owned by the variants editor
  doc.set(body);
  if (req.params.resource === 'pages') doc.markModified('content');
  await doc.save();
  await recordRedirects(before);
  void revalidateSite();
  res.json(doc);
});

adminRouter.delete('/:resource/:id', async (req, res) => {
  const { resource, id } = req.params ;
  if (resource === 'pages') return res.status(400).json({ error: 'Built-in pages cannot be deleted' });
  if (resource === 'pillars' && (await CategoryModel.exists({ pillar: id }))) {
    return res.status(409).json({ error: 'Move or delete its categories first' });
  }
  if (resource === 'categories' && (await ProductModel.exists({ category: id }))) {
    return res.status(409).json({ error: 'Move or delete its products first' });
  }
  await res.locals.r.model.deleteOne({ _id: id });
  if (resource === 'products') await PackModel.deleteMany({ product: id });
  if (resource === 'products') await ProductModel.updateMany({}, { $pull: { related: id } });
  if (resource === 'industries') await ProductModel.updateMany({}, { $pull: { applications: id } });
  if (resource === 'categories') await IndustryModel.updateMany({}, { $pull: { categories: id } });
  void revalidateSite();
  res.json({ ok: true });
});
