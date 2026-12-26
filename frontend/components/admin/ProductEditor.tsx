'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Field, type Options } from './Fields';
import { Variants } from './Variants';
import { resources } from './resources';
import { AdminPageHeader, ConfirmModal, StatusBadge } from './ui';

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export function ProductEditor({
  id,
  isNew,
  doc,
  setDoc,
  options,
  certifications,
  status,
  error,
  onSave,
  onRemove,
}: {
  id: string;
  isNew: boolean;
  doc: any;
  setDoc: React.Dispatch<React.SetStateAction<any>>;
  options: Options;
  certifications: string[];
  status: string;
  error: string;
  onSave: (e: React.FormEvent) => void;
  onRemove: () => Promise<void>;
}) {
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const fields = Object.fromEntries(resources.products.fields.map((f) => [f.key, f]));
  const val = (k: string) => (k === 'applications' || k === 'related' ? doc[k] || [] : doc[k]);
  const set = (k: string, v: any) => setDoc((d: any) => ({ ...d, [k]: v }));

  const renderField = (key: string) => {
    const def = fields[key];
    if (!def) return null;
    return (
      <Field
        key={`${id}-${key}`}
        def={def}
        value={val(key)}
        options={options}
        certifications={certifications}
        onChange={(v) => {
          if (key === 'name' && !slugTouched) {
            setDoc((d: any) => ({ ...d, name: v, slug: slugify(String(v || '')) }));
          } else {
            if (key === 'slug') setSlugTouched(true);
            set(key, v);
          }
        }}
      />
    );
  };

  async function handleDelete() {
    setDeleting(true);
    await onRemove();
    setDeleting(false);
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/products" className="link text-sm">← Back to products</Link>
        {!isNew && doc?.slug && (
          <a href={`/shop/${doc.slug}`} target="_blank" rel="noopener" className="btn btn-outline text-xs">
            View in shop ↗
          </a>
        )}
      </div>

      <AdminPageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {isNew ? 'Add new product' : doc?.name || 'Edit product'}
            {!isNew && doc && (
              <>
                <StatusBadge value={doc.published ? 'Active' : 'Blocked'} />
                {doc.inShop && <span className="badge">In Shop &amp; POS</span>}
              </>
            )}
          </span>
        }
        subtitle={
          isNew
            ? 'Create a product with technical specs, media, tax settings, and SEO. You can add pack sizes & pricing right after saving.'
            : 'Update product specifications, media, shop visibility, and pack variants.'
        }
      />

      <form onSubmit={onSave} className="space-y-6">
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_23rem]">
          {/* Left main column */}
          <div className="min-w-0 space-y-6">
            <section className="card space-y-4 p-5 sm:p-6">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Basic information</h2>
                <p className="text-xs text-muted">Product title, URL slug, and storefront descriptions.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderField('name')}
                {renderField('slug')}
              </div>
              {renderField('shortDescription')}
              {renderField('description')}
            </section>

            <section className="card space-y-4 p-5 sm:p-6">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Technical specifications</h2>
                <p className="text-xs text-muted">B2B ingredient specs shown on product specification sheets.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {renderField('form')}
                {renderField('mesh')}
                {renderField('purity')}
                {renderField('moisture')}
                {renderField('keySpec')}
                {renderField('packaging')}
              </div>
              {renderField('certifications')}
            </section>

            <section className="card space-y-4 p-5 sm:p-6">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Product media</h2>
                <p className="text-xs text-muted">Upload high-resolution product images or paste image URLs.</p>
              </div>
              {renderField('images')}
            </section>
          </div>

          {/* Right sidebar column */}
          <div className="space-y-6 xl:sticky xl:top-20">
            <section className="card space-y-4 p-5">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Visibility &amp; channel</h2>
              </div>
              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-3">
                <div>
                  <span className="block text-sm font-bold text-ink">Published</span>
                  <span className="block text-xs text-muted">Visible on storefront</span>
                </div>
                <input
                  type="checkbox"
                  className="size-5 accent-green"
                  checked={doc.published ?? true}
                  onChange={(e) => set('published', e.target.checked)}
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-3">
                <div>
                  <span className="block text-sm font-bold text-ink">Sell in Shop &amp; POS</span>
                  <span className="block text-xs text-muted">Requires at least 1 priced variant</span>
                </div>
                <input
                  type="checkbox"
                  className="size-5 accent-green"
                  checked={!!doc.inShop}
                  onChange={(e) => set('inShop', e.target.checked)}
                />
              </label>

              {renderField('order')}
            </section>

            <section className="card space-y-4 p-5">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Organization</h2>
              </div>
              {renderField('category')}
              {renderField('applications')}
              {renderField('related')}
            </section>

            <section className="card space-y-4 p-5">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Tax &amp; invoicing</h2>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {renderField('hsn')}
                {renderField('taxPercent')}
              </div>
            </section>

            <section className="card space-y-4 p-5">
              <div className="border-b border-[#eef2ea] pb-3">
                <h2 className="text-base font-extrabold text-ink">Search engine (SEO)</h2>
              </div>
              {renderField('seo')}
            </section>
          </div>
        </div>

        <div className="sticky bottom-3 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-[#dfe6d8] bg-white/95 px-5 py-3.5 shadow-lg backdrop-blur">
          <button type="submit" className="btn btn-solid">
            {isNew ? 'Create product' : 'Save changes'}
          </button>
          {!isNew && (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="btn border-chili/30 bg-chili/5 text-chili hover:bg-chili hover:text-white"
            >
              Delete product
            </button>
          )}
          {status && <span role="status" className="text-sm font-semibold text-green-deep">{status}</span>}
          {error && <span role="alert" className="text-sm font-semibold text-chili">{error}</span>}
        </div>
      </form>

      {isNew ? (
        <div className="card border-dashed border-green/40 bg-mint/40 p-5 text-sm text-green-deep">
          <strong>Variants &amp; pricing:</strong> Save this product first, then you can add pack sizes, SKUs, prices, and stock levels right below.
        </div>
      ) : (
        <Variants productId={id} />
      )}

      <ConfirmModal
        open={confirmDelete}
        title={`Delete "${doc?.name || 'product'}"?`}
        message="This will permanently delete the product and all its pack variants. This action cannot be undone."
        confirmLabel="Delete product"
        busy={deleting}
        onClose={() => !deleting && setConfirmDelete(false)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
