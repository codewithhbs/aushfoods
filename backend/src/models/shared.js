import { Schema } from 'mongoose';

export const ImageSchema = new Schema(
  {
    url: { type: String, default: '' },
    alt: { type: String, default: '' },
    credit: { type: String, default: '' },
    creditUrl: { type: String, default: '' },
    publicId: { type: String, default: '' },
  },
  { _id: false },
);

export const SeoSchema = new Schema(
  {
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    noindex: { type: Boolean, default: false },
  },
  { _id: false },
);

export const slugField = {
  type: String,
  required: true,
  unique: true,
  lowercase: true,
  trim: true,
  match: [/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug: lowercase letters, numbers and hyphens only'] ,
};

export const common = {
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
  seo: { type: SeoSchema, default: () => ({}) },
};
