'use client';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Field, type Options } from '@/components/admin/Fields';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { Variants } from '@/components/admin/Variants';
import { resources } from '@/components/admin/resources';
import { AdminPageHeader, ConfirmModal } from '@/components/admin/ui';

export default function Edit() {
  const { resource, id } = useParams<{ resource: string; id: string }>();
  const def = resources[resource];
  const router = useRouter();
  const isNew = id === 'new';
  const [doc, setDoc] = useState<any>(null);
  const [options, setOptions] = useState<Options>({});
  const [certifications, setCertifications] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!def) return;
    const fail = (e: Error) => setError(e.message);
    if (isNew) {
      setDoc({ published: true, order: 0 });
    } else api(`/${resource}/${id}`).then(setDoc).catch(fail);
    const sources = [...new Set(def.fields.map((f) => f.source).filter(Boolean) as string[])];
    Promise.all(sources.map(async (s) => [s, await api(`/${s}?all=1`)] as const)).then((e) => setOptions(Object.fromEntries(e))).catch(fail);
    api('/settings').then((s) => setCertifications(s.certifications || [])).catch(fail);
  }, [resource, id, isNew, def]);

  if (!def) notFound();

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setStatus('Saving…');
    try {
      const saved = await api(isNew ? `/${resource}` : `/${resource}/${id}`, isNew ? 'POST' : 'PUT', doc);
      setStatus('Saved. The site updates within a few seconds.');
      if (isNew) router.replace(`/admin/${resource}/${saved._id}`);
      else setDoc(saved);
    } catch (err) {
      setStatus('');
      setError((err as Error).message);
    }
  }

  async function remove() {
    setDeleting(true);
    try {
      await api(`/${resource}/${id}`, 'DELETE');
      router.push(`/admin/${resource}`);
    } catch (err) {
      setError((err as Error).message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  if (resource === 'products' && doc) {
    return (
      <ProductEditor
        id={id}
        isNew={isNew}
        doc={doc}
        setDoc={setDoc}
        options={options}
        certifications={certifications}
        status={status}
        error={error}
        onSave={save}
        onRemove={remove}
      />
    );
  }

  return (
    <div className="w-full space-y-6">
      <p><Link href={`/admin/${resource}`} className="link text-sm">← Back to {def.label.toLowerCase()}</Link></p>

      <AdminPageHeader
        title={isNew ? `New ${def.singular}` : doc?.[def.title] || 'Loading…'}
        subtitle={isNew ? `Create a new ${def.singular} record.` : `Edit ${def.singular} details and storefront visibility.`}
      />

      {doc && (
        <form onSubmit={save} className="card space-y-5 p-5 sm:p-6">
          {def.fields.map((f) => (
            <Field
              key={`${id}-${f.key}`}
              def={f}
              value={f.key === 'applications' || f.key === 'related' || f.key === 'categories' ? doc[f.key] || [] : doc[f.key]}
              options={options}
              certifications={certifications}
              onChange={(v) => setDoc((d: any) => ({ ...d, [f.key]: v }))}
            />
          ))}
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-[#e3e8de] bg-white pt-4">
            <button className="btn btn-solid">Save {def.singular}</button>
            {!isNew && !def.fixed && (
              <button type="button" onClick={() => setConfirmDelete(true)} className="btn border-chili/30 bg-chili/5 text-chili hover:bg-chili hover:text-white">
                Delete
              </button>
            )}
            {status && <span role="status" className="text-sm font-semibold text-green-deep">{status}</span>}
            {error && <span role="alert" className="text-sm font-semibold text-chili">{error}</span>}
          </div>
        </form>
      )}
      {!isNew && resource === 'products' && <Variants productId={id} />}
      {!doc && (
        <p role="alert" className={error ? 'rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili' : 'text-sm text-muted'}>
          {error || 'Loading…'}
        </p>
      )}

      <ConfirmModal
        open={confirmDelete}
        title={`Delete ${def.singular}?`}
        message={`Are you sure you want to permanently delete this ${def.singular}? This action cannot be undone.`}
        confirmLabel={`Delete ${def.singular}`}
        busy={deleting}
        onClose={() => !deleting && setConfirmDelete(false)}
        onConfirm={remove}
      />
    </div>
  );
}
