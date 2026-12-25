import { Schema, model } from 'mongoose';
import { ImageSchema, common, slugField } from './shared.js';

const Pillar = new Schema(
  {
    name: { type: String, required: true },
    shortName: { type: String, default: '' },
    slug: slugField,
    summary: { type: String, default: '' },
    intro: { type: String, default: '' },
    image: { type: ImageSchema, default: () => ({}) },
    ...common,
  },
  { timestamps: true },
);

const Category = new Schema(
  {
    name: { type: String, required: true },
    slug: slugField,
    pillar: { type: Schema.Types.ObjectId, ref: 'Pillar', required: true, index: true },
    summary: { type: String, default: '' },
    image: { type: ImageSchema, default: () => ({}) },
    ...common,
  },
  { timestamps: true },
);

export const specShape = {
  form: { type: String, default: '' },
  mesh: { type: String, default: '' },
  purity: { type: String, default: '' },
  moisture: { type: String, default: '' },
  keySpec: { type: String, default: '' },
};

const Product = new Schema(
  {
    name: { type: String, required: true },
    slug: slugField,
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    images: { type: [ImageSchema], default: [] },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    ...specShape,
    certifications: { type: [String], default: [] },
    packaging: { type: String, default: '' },
    applications: [{ type: Schema.Types.ObjectId, ref: 'Industry' }],
    related: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    optionNames: { type: [String], default: [] }, // variant choices, e.g. Pack size, Mesh
    hsn: { type: String, default: '' },
    inShop: { type: Boolean, default: false, index: true }, // sold online and at the POS
    taxPercent: { type: Number, default: 0, min: 0, max: 100 },
    ...common,
  },
  { timestamps: true },
);

const Industry = new Schema(
  {
    name: { type: String, required: true },
    slug: slugField,
    tagline: { type: String, default: '' },
    altTagline: { type: String, default: '' },
    details: { type: String, default: '' },
    keyPitch: { type: String, default: '' },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    image: { type: ImageSchema, default: () => ({}) },
    ...common,
  },
  { timestamps: true },
);

export const PillarModel = model('Pillar', Pillar);
export const CategoryModel = model('Category', Category);
export const ProductModel = model('Product', Product);
export const IndustryModel = model('Industry', Industry);
