import { Schema, model } from 'mongoose';
import { ImageSchema, SeoSchema, common, slugField } from './shared.js';

const Post = new Schema(
  {
    title: { type: String, required: true },
    slug: slugField,
    excerpt: { type: String, default: '' },
    body: { type: String, default: '' }, // Markdown
    author: { type: String, default: '' },
    image: { type: ImageSchema, default: () => ({}) },
    publishedAt: { type: Date, default: Date.now },
    ...common,
  },
  { timestamps: true },
);

const Faq = new Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
    order: common.order,
    published: common.published,
  },
  { timestamps: true },
);

// Page text for every section. `content` is a free-form tree edited in the admin.
const Page = new Schema(
  {
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    content: { type: Schema.Types.Mixed, default: {} },
    seo: { type: SeoSchema, default: () => ({}) },
  },
  { timestamps: true, minimize: false },
);

const Settings = new Schema(
  {
    singleton: { type: String, default: 'site', unique: true },
    siteName: { type: String, default: 'Aushfoods' },
    email: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    leadWhatsapp: { type: String, default: '' },
    gstin: { type: String, default: '' }, // printed on invoices
    gstState: { type: String, default: 'Delhi' }, // decides CGST+SGST or IGST
    address: { type: String, default: '' },
    logo: { type: ImageSchema, default: () => ({}) },
    wordmark: { type: ImageSchema, default: () => ({}) },
    socials: { type: [new Schema({ label: String, url: String }, { _id: false })], default: [] },
    certifications: { type: [String], default: [] },
    ga4Id: { type: String, default: '' },
    searchConsole: { type: String, default: '' },
    defaultOgImage: { type: String, default: '' },
  },
  { timestamps: true },
);

const Redirect = new Schema(
  { from: { type: String, required: true, unique: true }, to: { type: String, required: true } },
  { timestamps: true },
);

export const PostModel = model('Post', Post);
export const FaqModel = model('Faq', Faq);
export const PageModel = model('Page', Page);
export const SettingsModel = model('Settings', Settings);
export const RedirectModel = model('Redirect', Redirect);
