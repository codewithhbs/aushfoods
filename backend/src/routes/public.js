import { Router } from 'express';
import { CategoryModel, IndustryModel, PillarModel, ProductModel } from '../models/catalog.js';
import { PackModel } from '../models/commerce.js';
import { paging, search } from '../services/paginate.js';
import { FaqModel, PageModel, PostModel, RedirectModel, SettingsModel } from '../models/content.js';

export const publicRouter = Router();

const live = { published: true };
const sort = { order: 1 , name: 1  };
const notFound = (res) => res.status(404).json({ error: 'Not found' });

async function publicSettings() {
  const s = (await SettingsModel.findOne().lean()) || {};
  delete s.leadWhatsapp;
  return s;
}

/** Published pillars with their published categories. */
async function tree() {
  const [pillars, categories] = await Promise.all([
    PillarModel.find(live).sort(sort).lean(),
    CategoryModel.find(live).sort(sort).lean(),
  ]);
  return pillars.map((p) => ({ ...p, categories: categories.filter((c) => String(c.pillar) === String(p._id)) }));
}

publicRouter.get('/bootstrap', async (_req, res) => {
  const [settings, pillars, industries, site] = await Promise.all([
    publicSettings(),
    tree(),
    IndustryModel.find(live).sort(sort).select('name slug tagline').lean(),
    PageModel.findOne({ key: 'site' }).lean(),
  ]);
  res.json({ settings, pillars, industries, site: site?.content || {} });
});

publicRouter.get('/pages/:key', async (req, res) => {
  const page = await PageModel.findOne({ key: req.params.key }).lean();
  return page ? res.json(page) : notFound(res);
});

publicRouter.get('/pillars/:slug', async (req, res) => {
  const pillar = (await tree()).find((p) => p.slug === req.params.slug);
  return pillar ? res.json(pillar) : notFound(res);
});

/** Lowest selling price for each product that can be bought online. */
async function onlinePrices(products) {
  const ids = products.filter((p) => p.inShop).map((p) => p._id);
  const packs = await PackModel.find({ product: { $in: ids }, active: true, price: { $gt: 0 } }).select('product price').lean();
  const lowest = new Map();
  for (const k of packs) lowest.set(String(k.product), Math.min(k.price, lowest.get(String(k.product)) ?? Infinity));
  return lowest;
}

publicRouter.get('/categories/:slug', async (req, res) => {
  const category = await CategoryModel.findOne({ slug: req.params.slug, ...live }).populate('pillar').lean();
  if (!category?.pillar?.published) return notFound(res);
  const products = await ProductModel.find({ category: category._id, ...live }).sort(sort).lean();
  const price = await onlinePrices(products);
  res.json({ ...category, products: products.map((p) => ({ ...p, fromPrice: price.get(String(p._id)) })) });
});

publicRouter.get('/products/:slug', async (req, res) => {
  const product = await ProductModel.findOne({ slug: req.params.slug, ...live })
    .populate({ path: 'category', populate: { path: 'pillar' } })
    .populate({ path: 'applications', match: live, select: 'name slug' })
    .populate({ path: 'related', match: live, populate: { path: 'category', populate: { path: 'pillar' } } })
    .lean();
  if (!product?.category?.published || !product.category.pillar?.published) return notFound(res);
  const viaCategory = await IndustryModel.find({ categories: product.category._id, ...live }).sort(sort).select('name slug').lean();
  const industries = new Map([...product.applications, ...viaCategory].map((i) => [i.slug, i]));
  const related = product.related.length
    ? product.related
    : await ProductModel.find({ category: product.category._id, _id: { $ne: product._id }, ...live })
        .sort(sort)
        .limit(5)
        .populate({ path: 'category', populate: { path: 'pillar' } })
        .lean();
  const price = await onlinePrices([product]);
  res.json({ ...product, fromPrice: price.get(String(product._id)), industries: [...industries.values()], related });
});

publicRouter.get('/industries', async (_req, res) => {
  res.json(await IndustryModel.find(live).sort(sort).lean());
});

publicRouter.get('/industries/:slug', async (req, res) => {
  const industry = await IndustryModel.findOne({ slug: req.params.slug, ...live })
    .populate({ path: 'categories', match: live, populate: { path: 'pillar' } })
    .lean();
  if (!industry) return notFound(res);
  const products = await ProductModel.find({ applications: industry._id, ...live })
    .sort(sort)
    .populate({ path: 'category', populate: { path: 'pillar' } })
    .lean();
  res.json({ ...industry, products });
});

const postFilter = () => ({ ...live, publishedAt: { $lte: new Date() } });

publicRouter.get('/posts', async (_req, res) => {
  res.json(await PostModel.find(postFilter()).sort({ publishedAt: -1 }).select('-body').lean());
});

publicRouter.get('/posts/:slug', async (req, res) => {
  const post = await PostModel.findOne({ slug: req.params.slug, ...postFilter() }).lean();
  return post ? res.json(post) : notFound(res);
});

publicRouter.get('/faqs', async (_req, res) => {
  res.json(await FaqModel.find(live).sort({ order: 1 }).lean());
});

publicRouter.get('/catalog', async (_req, res) => {
  const products = await ProductModel.find(live)
    .sort(sort)
    .populate({ path: 'category', populate: { path: 'pillar' } })
    .lean();
  res.json(
    products
      .filter((p) => p.category?.published && p.category.pillar?.published)
      .map((p) => ({
        id: String(p._id),
        name: p.name,
        slug: p.slug,
        pillar: p.category.pillar.slug,
        form: p.form,
        mesh: p.mesh,
        purity: p.purity,
        moisture: p.moisture,
        keySpec: p.keySpec,
        certifications: p.certifications,
        packaging: p.packaging,
      })),
  );
});

/* ---------- shop ---------- */
const shopPacks = () => PackModel.find({ active: true, price: { $gt: 0 } }).sort({ price: 1 }).lean();

const shopItem = (p, packs) => ({
  name: p.name,
  slug: p.slug,
  image: p.images?.[0] || null,
  summary: p.shortDescription,
  category: p.category.name,
  fromPrice: packs[0].price,
  inStock: packs.some((k) => k.stock === null || k.stock > 0),
  packs: packs.map((k) => ({ id: String(k._id), label: k.label, options: k.options?.length ? k.options : [k.label], price: k.price, mrp: k.mrp, image: k.image, stock: k.stock })),
  optionNames: p.optionNames?.length ? p.optionNames : ['Pack size'],
});

publicRouter.get('/shop', async (req, res) => {
  const q = req.query;
  const [pillars, packs] = await Promise.all([tree(), shopPacks()]);
  const pillar = pillars.find((p) => p.slug === q.pillar);
  const categories = pillars.flatMap((p) => p.categories.map((c) => ({ ...c, pillarSlug: p.slug })));
  const allowed = categories.filter((c) => (!pillar || c.pillarSlug === pillar.slug) && (!q.category || c.slug === q.category));
  const rx = search(q.q);
  const products = await ProductModel.find({ ...live, inShop: true, category: { $in: allowed.map((c) => c._id) }, ...(rx ? { name: rx } : {}) })
    .populate({ path: 'category', select: 'name' })
    .lean();
  // A product without its own photo shows its pillar's picture.
  const fallback = new Map(categories.map((c) => [String(c._id), pillars.find((p) => p.slug === c.pillarSlug).image]));
  const byProduct = new Map();
  packs.forEach((k) => byProduct.set(String(k.product), [...(byProduct.get(String(k.product)) || []), k]));

  const min = Number(q.min) || 0;
  const max = Number(q.max) || Infinity;
  const items = products
    .filter((p) => byProduct.has(String(p._id)))
    .map((p) => {
      const item = shopItem(p, byProduct.get(String(p._id)));
      return { ...item, image: item.image?.url ? item.image : fallback.get(String(p.category._id)), created: p.createdAt };
    })
    .filter((p) => p.packs.some((k) => k.price >= min && k.price <= max) && (q.stock !== '1' || p.inStock));
  items.sort((a, b) =>
    q.sort === 'price-asc' ? a.fromPrice - b.fromPrice
      : q.sort === 'price-desc' ? b.fromPrice - a.fromPrice
      : q.sort === 'new' ? +b.created - +a.created
      : a.name.localeCompare(b.name),
  );
  const { limit, page } = paging(q, 12);
  res.json({ rows: items.slice((page - 1) * limit, page * limit), total: items.length, page, pages: Math.max(1, Math.ceil(items.length / limit)) });
});

publicRouter.get('/shop/:slug', async (req, res) => {
  const p = await ProductModel.findOne({ slug: req.params.slug, inShop: true, ...live })
    .populate({ path: 'category', populate: { path: 'pillar' } })
    .populate({ path: 'applications', match: live, select: 'name slug tagline' })
    .lean();
  if (!p?.category?.published || !p.category.pillar?.published) return notFound(res);
  const packs = await PackModel.find({ product: p._id, active: true, price: { $gt: 0 } }).sort({ price: 1 }).lean();
  if (!packs.length) return notFound(res);
    // A product without its own photo shows its category or pillar photo.
  const fallback = [p.category.image, p.category.pillar.image].find((i) => i?.url);
  const images = p.images?.some((i) => i.url) || !fallback ? p.images : [fallback];
  const viaCategory = await IndustryModel.find({ categories: p.category._id, ...live }).sort(sort).select('name slug tagline').lean();
  const industries = [...new Map([...(p.applications || []), ...viaCategory].map((i) => [i.slug, i])).values()];

  // Related: hand-picked first, then the same category, then the rest of the pillar.
  const pillarCategories = await CategoryModel.find({ pillar: p.category.pillar._id, ...live }).select('name image').lean();
  const others = await ProductModel.find({ ...live, inShop: true, _id: { $ne: p._id }, category: { $in: pillarCategories.map((c) => c._id) } }).sort(sort).lean();
  const rank = (x) => ((p.related || []).some((id) => String(id) === String(x._id)) ? 0 : String(x.category) === String(p.category._id) ? 1 : 2);
  others.sort((a, b) => rank(a) - rank(b));
  const otherPacks = await PackModel.find({ product: { $in: others.map((o) => o._id) }, active: true, price: { $gt: 0 } }).sort({ price: 1 }).lean();
  const related = others
    .map((o) => ({ o, packs: otherPacks.filter((k) => String(k.product) === String(o._id)), category: pillarCategories.find((c) => String(c._id) === String(o.category)) }))
    .filter((x) => x.packs.length)
    .slice(0, 8)
    .map(({ o, packs: k, category }) => {
      const item = shopItem({ ...o, category }, k);
      return { ...item, image: item.image?.url ? item.image : [category.image, p.category.pillar.image].find((i) => i?.url) || null };
    });
  res.json({ ...p, ...shopItem({ ...p, category: p.category }, packs), category: p.category, images, industries, related });
});

/** Every credited photograph on the site, for the image credits page. */
publicRouter.get('/credits', async (_req, res) => {
  const docs = await Promise.all([PageModel, PillarModel, CategoryModel, ProductModel, IndustryModel, PostModel].map((m) => m.find().lean()));
  const found = new Map();
  const walk = (v) => {
    if (!v || typeof v !== 'object' || v._bsontype || v instanceof Date) return;
    if (typeof v.url === 'string' && v.credit) found.set(v.url, { url: v.url, alt: v.alt || '', credit: v.credit, creditUrl: v.creditUrl || '' });
    Object.values(v).forEach(walk);
  };
  walk(docs);
  res.json([...found.values()]);
});

publicRouter.get('/redirects', async (_req, res) => {
  res.json(await RedirectModel.find().select('from to -_id').lean());
});

publicRouter.get('/sitemap', async (_req, res) => {
  const [pillars, industries, posts, pages] = await Promise.all([
    tree(),
    IndustryModel.find(live).lean(),
    PostModel.find(postFilter()).lean(),
    PageModel.find().lean(),
  ]);
  const out = [];
  const add = (path, doc) => {
    if (!doc?.seo?.noindex) out.push({ path, updatedAt: doc?.updatedAt });
  };
  const staticPaths = {
    home: '/', 'food-ingredients': '/food-ingredients', industries: '/industries', quality: '/quality-compliance',
    about: '/about', contact: '/contact', quote: '/get-quote', sample: '/request-sample', blog: '/blog',
    privacy: '/privacy-policy', terms: '/terms', refund: '/refund-policy', cancellation: '/cancellation-policy', shipping: '/shipping-policy', disclaimer: '/disclaimer', cookie: '/cookie-policy',
  };
  for (const [key, path] of Object.entries(staticPaths)) add(path, pages.find((p) => p.key === key));
  const categories = new Map();
  for (const p of pillars) {
    add(`/food-ingredients/${p.slug}`, p);
    for (const c of p.categories) {
      categories.set(String(c._id), `/food-ingredients/${p.slug}/${c.slug}`);
      add(categories.get(String(c._id)), c);
    }
  }
  add('/shop', pages.find((p) => p.key === 'shop'));
  const sellable = new Set((await PackModel.find({ active: true, price: { $gt: 0 } }).select('product').lean()).map((k) => String(k.product)));
  for (const p of await ProductModel.find(live).lean()) {
    if (p.inShop && sellable.has(String(p._id))) add(`/shop/${p.slug}`, p);
    const base = categories.get(String(p.category));
    if (base) add(`${base}/${p.slug}`, p);
  }
  industries.forEach((i) => add(`/industries/${i.slug}`, i));
  posts.forEach((p) => add(`/blog/${p.slug}`, p));
  res.json(out);
});
