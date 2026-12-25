export type FieldType =
  | 'text' | 'textarea' | 'html' | 'number' | 'optnumber' | 'bool' | 'date' | 'ref' | 'refs'
  | 'lines' | 'checks' | 'image' | 'images' | 'seo' | 'tree' | 'links';

export interface FieldDef { key: string; label: string; type: FieldType; source?: string; required?: boolean; help?: string; off?: boolean }
export interface Resource { label: string; singular: string; title: string; columns: string[]; fields: FieldDef[]; fixed?: boolean; filters?: { key: string; label: string; source?: string; options?: [string, string][] }[] }

const name: FieldDef = { key: 'name', label: 'Name', type: 'text', required: true };
const slug: FieldDef = { key: 'slug', label: 'Slug', type: 'text', required: true, help: 'Lowercase with hyphens. Changing it adds a 301 redirect from the old address.' };
const order: FieldDef = { key: 'order', label: 'Sort order', type: 'number' };
const published: FieldDef = { key: 'published', label: 'Published', type: 'bool' };
const seo: FieldDef = { key: 'seo', label: 'SEO', type: 'seo' };
const image: FieldDef = { key: 'image', label: 'Image', type: 'image' };
const live = { key: 'published', label: 'Published or not', options: [['true', 'Published'], ['false', 'Hidden']] as [string, string][] };
const text = (key: string, label: string): FieldDef => ({ key, label, type: 'text' });
const area = (key: string, label: string): FieldDef => ({ key, label, type: 'textarea' });

export const resources: Record<string, Resource> = {
  products: {
    label: 'Products', singular: 'product', title: 'name', columns: ['name', 'slug', 'inShop', 'published'],
    filters: [{ key: 'category', label: 'All categories', source: 'categories' }, { key: 'inShop', label: 'Shop or not', options: [['true', 'In shop'], ['false', 'Not in shop']] }, live],
    fields: [
      name, slug,
      { key: 'category', label: 'Category', type: 'ref', source: 'categories', required: true },
      area('shortDescription', 'Short description'),
      { key: 'description', label: 'Description', type: 'html' },
      text('form', 'Form & drying method'), text('mesh', 'Mesh / cut size'), text('purity', 'Purity / carrier policy'),
      text('moisture', 'Max moisture'), text('keySpec', 'Key bioactive / quality spec'),
      { key: 'certifications', label: 'Certifications', type: 'checks' },
      text('packaging', 'Packaging'),
      { key: 'images', label: 'Images', type: 'images' },
      { key: 'applications', label: 'Industries', type: 'refs', source: 'industries' },
      { key: 'related', label: 'Related products', type: 'refs', source: 'products' },
      { key: 'inShop', label: 'Sell in shop and POS', type: 'bool', off: true, help: 'The shop also needs at least one variant with a price (below the form).' },
      { key: 'hsn', label: 'HSN code (for invoices)', type: 'text' },
      { key: 'taxPercent', label: 'Tax % (GST)', type: 'number' },
      order, published, seo,
    ],
  },
  packs: {
    label: 'Variants and stock', singular: 'variant', title: 'label', columns: ['product.name', 'label', 'price', 'stock', 'active'], fixed: true,
    filters: [{ key: 'product', label: 'All products', source: 'products' }, { key: 'level', label: 'Any stock', options: [['low', 'Low (10 or less)'], ['out', 'Out of stock']] }, { key: 'active', label: 'Active or not', options: [['true', 'Active'], ['false', 'Inactive']] }],
    fields: [
      { key: 'price', label: 'Price in ₹, before tax', type: 'number' },
      { key: 'stock', label: 'Stock', type: 'optnumber', help: 'Leave empty to sell without tracking stock. Add or remove variants on the product page.' },
      { key: 'sku', label: 'SKU', type: 'text' },
      { key: 'active', label: 'Active', type: 'bool' },
    ],
  },
  categories: {
    filters: [{ key: 'pillar', label: 'All pillars', source: 'pillars' }, live],
    label: 'Categories', singular: 'category', title: 'name', columns: ['name', 'slug', 'published'],
    fields: [name, slug, { key: 'pillar', label: 'Pillar', type: 'ref', source: 'pillars', required: true }, area('summary', 'Summary'), image, order, published, seo],
  },
  pillars: {
    filters: [live],
    label: 'Pillars', singular: 'pillar', title: 'name', columns: ['name', 'slug', 'published'],
    fields: [name, text('shortName', 'Short name (footer)'), slug, area('summary', 'Summary (home and lists)'), area('intro', 'Intro (pillar page)'), image, order, published, seo],
  },
  industries: {
    filters: [live],
    label: 'Industries', singular: 'industry', title: 'name', columns: ['name', 'slug', 'published'],
    fields: [name, slug, area('tagline', 'Tagline'), area('altTagline', 'Secondary tagline'), area('details', 'Details'), area('keyPitch', 'Key pitch'), { key: 'categories', label: 'Categories to start with', type: 'refs', source: 'categories' }, image, order, published, seo],
  },
  posts: {
    filters: [live],
    label: 'Blog posts', singular: 'post', title: 'title', columns: ['title', 'slug', 'published'],
    fields: [{ key: 'title', label: 'Title', type: 'text', required: true }, slug, area('excerpt', 'Excerpt'), { key: 'body', label: 'Body', type: 'html' }, text('author', 'Author'), { key: 'publishedAt', label: 'Publish date', type: 'date' }, image, published, seo],
  },
  faqs: {
    filters: [live],
    label: 'FAQs', singular: 'FAQ', title: 'question', columns: ['question', 'published'],
    fields: [{ key: 'question', label: 'Question', type: 'text', required: true }, { key: 'answer', label: 'Answer', type: 'textarea', required: true }, order, published],
  },
  pages: {
    label: 'Page text', singular: 'page', title: 'title', columns: ['title', 'key'], fixed: true,
    fields: [{ key: 'content', label: 'Text', type: 'tree' }, seo],
  },
};

export const settingsFields: FieldDef[] = [
  text('siteName', 'Site name'), text('email', 'Public email (also receives leads)'),
  { key: 'whatsapp', label: 'Public WhatsApp number', type: 'text', help: 'With country code. The WhatsApp button stays hidden while this is empty.' },
  { key: 'leadWhatsapp', label: 'WhatsApp number that receives leads', type: 'text', help: 'Optional. Falls back to the public number.' },
  text('address', 'Address'), text('gstin', 'GSTIN (printed on invoices)'), text('gstState', 'State of GST registration'), { key: 'logo', label: 'Full logo', type: 'image' }, { key: 'wordmark', label: 'Header wordmark', type: 'image' },
  { key: 'socials', label: 'Social links', type: 'links' },
  { key: 'certifications', label: 'Certifications (one per line)', type: 'lines' },
  text('ga4Id', 'GA4 measurement ID'), text('searchConsole', 'Search Console verification code'), text('defaultOgImage', 'Default social share image URL'),
];
