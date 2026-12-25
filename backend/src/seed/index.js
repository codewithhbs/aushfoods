/**
 * Seeds the database. Safe to run again: existing records are left as they are,
 * so admin edits are never overwritten.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { env } from '../env.js';
import { AdminUserModel } from '../models/admin.js';
import { CategoryModel, IndustryModel, PillarModel, ProductModel } from '../models/catalog.js';
import { FaqModel, PageModel, SettingsModel } from '../models/content.js';
import { LeadModel } from '../models/lead.js';
import { CartEventModel, CartModel, OrderModel, PackModel, UserModel } from '../models/commerce.js';
import { categories, industries, pillars, productSpecs } from './catalog.js';
import { faqs, pages } from './pages.js';

const slugify = (s) => s.toLowerCase().replace(/%/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function ensure(model, filter, doc) {
  return (await model.findOne(filter)) || model.create(doc);
}

/** Adds text introduced by an update without touching anything the admin has edited. */
function addMissing(target, defaults) {
  let changed = false;
  for (const [k, v] of Object.entries(defaults)) {
    if (target[k] === undefined) {
      target[k] = v;
      changed = true;
    } else if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object') {
      changed = addMissing(target[k], v) || changed;
    }
  }
  return changed;
}

async function main() {
  await mongoose.connect(env.mongoUri);
  await Promise.all([AdminUserModel, PillarModel, CategoryModel, ProductModel, IndustryModel, LeadModel, PackModel, UserModel, CartModel, CartEventModel, OrderModel].map((m) => m.init()));

  const email = (process.env.ADMIN_EMAIL || '').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (email && password.length >= 12) {
    if (!(await AdminUserModel.exists({ email }))) {
      await AdminUserModel.create({ email, passwordHash: await bcrypt.hash(password, 12) });
      console.log(`Admin created: ${email}`);
    }
  } else {
    console.warn('No admin created. Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters) and run the seed again.');
  }

  // The catalogue is seeded once. Later runs never re-create renamed or deleted records.
  // "Once" means a run that finished: an interrupted run is completed by the next one.
  const state = mongoose.connection.collection('seedstate');
  const seeded = (await state.findOne({ key: 'catalog' })) || (await IndustryModel.countDocuments()) >= industries.length;
  if (!seeded) {
    const pillarDocs = [];
    for (const [n, p] of pillars.entries()) pillarDocs.push(await ensure(PillarModel, { slug: p.slug }, { ...p, order: n + 1 }));

    const categoryDocs = [];
    for (const [n, [pi, slug, name, products]] of categories.entries()) {
      const category = await ensure(CategoryModel, { slug }, { slug, name, pillar: pillarDocs[pi]._id, order: n + 1 });
      categoryDocs.push(category);
      for (const [order, productName] of products.entries()) {
        const productSlug = slugify(productName);
        await ensure(ProductModel, { slug: productSlug }, { name: productName, slug: productSlug, category: category._id, order: order + 1, ...productSpecs[productName] });
      }
    }

    for (const [n, { cats, ...i }] of industries.entries()) {
      await ensure(IndustryModel, { slug: i.slug }, { ...i, categories: cats.map((c) => categoryDocs[c]._id), order: n + 1 });
    }
  }

  await state.updateOne({ key: 'catalog' }, { $set: { key: 'catalog' } }, { upsert: true });

  for (const p of pages) {
    const doc = await ensure(PageModel, { key: p.key }, p);
    // The first hero slides drew a jar. Swap them for the photo slides, unless someone uploaded their own picture.
    const old = doc.content?.v2?.hero?.slides;
    const untouched = old?.length && old.every((s) => s.style === 'jar' && (!s.image?.url || s.image.url.includes('upload.wikimedia.org')));
    if (untouched) delete doc.content.v2.hero;
    if (addMissing(doc.content, p.content) || untouched) {
      doc.markModified('content');
      await doc.save();
    }
  }
  if (!(await FaqModel.exists({}))) await FaqModel.insertMany(faqs.map((f, n) => ({ ...f, order: n + 1 })));
  await ensure(SettingsModel, { singleton: 'site' }, {
    siteName: 'Aushfoods',
    email: 'exports@aushfoods.com',
    whatsapp: '',
    address: 'New Delhi, India',
    certifications: ['FSSAI', 'ISO 22000', 'Heavy Metals & Microbial COA', 'Organic', 'Halal / Kosher'],
    logo: { url: '/brand/logo.png', alt: 'Aushfoods Food Ingredients' },
    wordmark: { url: '/brand/wordmark.png', alt: 'Aushfoods' },
  });

  const [p, c, pr, i] = await Promise.all([PillarModel, CategoryModel, ProductModel, IndustryModel].map((m) => m.countDocuments()));
  console.log(`Seeded: ${p} pillars, ${c} categories, ${pr} products, ${i} industries.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
