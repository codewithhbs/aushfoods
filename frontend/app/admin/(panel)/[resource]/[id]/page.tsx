'use client';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Field, type Options } from '@/components/admin/Fields';
import { Variants } from '@/components/admin/Variants';
import { resources } from '@/components/admin/resources';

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

  useEffect(() => {
    if (!def) return;
    const fail = (e: Error) => setError(e.message);
    if (isNew) {
      setDoc({ published: true, order: 0 });
    }
    else api(`/${resource}/${id}`).then(setDoc).catch(fail);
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
    if (!window.confirm(`Delete this ${def.singular}? This cannot be undone.`)) return;
    try {
      await api(`/${resource}/${id}`, 'DELETE');
      router.push(`/admin/${resource}`);
    } catch (err) { setError((err as Error).message); }
  }

  return (
    <div className={resource === 'products' ? 'max-w-6xl' : 'max-w-3xl'}>
      <p><Link href={`/admin/${resource}`} className="link">Back to {def.label.toLowerCase()}</Link></p>
      <h1 className="my-4 text-2xl font-bold">{isNew ? `New ${def.singular}` : doc?.[def.title] || '…'}</h1>
      {doc && (
        <form onSubmit={save} className="card space-y-5 p-5 sm:p-6">
          {def.fields.map((f) => (
            <Field key={`${id}-${f.key}`} def={f} value={f.key === 'applications' || f.key === 'related' || f.key === 'categories' ? doc[f.key] || [] : doc[f.key]} options={options} certifications={certifications}
              onChange={(v) => setDoc((d: any) => ({ ...d, [f.key]: v }))} />
          ))}
          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border-t border-line bg-white py-3">
            <button className="btn btn-solid">Save</button>
            {!isNew && !def.fixed && <button type="button" onClick={remove} className="cursor-pointer text-chili underline">Delete</button>}
            <span role="status">{status}</span>
            <span role="alert" className="text-chili">{error}</span>
          </div>
        </form>
      )}
      {!isNew && resource === 'products' && <Variants productId={id} />}
      {!doc && <p role="alert">{error || 'Loading…'}</p>}
    </div>
  );
}
