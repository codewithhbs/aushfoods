'use client';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, Select, useList } from '@/components/admin/list';
import { resources, type Resource } from '@/components/admin/resources';
import { inr } from '@/lib/types';

export default function Page() {
  const { resource } = useParams<{ resource: string }>();
  const def = resources[resource];
  if (!def) notFound();
  return <List key={resource} resource={resource} def={def} />;
}

function Filter({ f, value, onChange }: { f: NonNullable<Resource['filters']>[number]; value?: string; onChange: (v: string) => void }) {
  const [options, setOptions] = useState<[string, string][]>([]);
  useEffect(() => {
    if (f.source) api(`/${f.source}?all=1`).then((rows) => setOptions(rows.map((r: any) => [r._id, r.name]))).catch(() => {});
  }, [f.source]);
  return <Select label={f.label} value={value} onChange={onChange} options={f.source ? options : f.options || []} />;
}

const cell = (row: any, key: string) => {
  const v = key.split('.').reduce((o, k) => o?.[k], row);
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (key === 'price') return inr(v);
  if (key === 'stock') return v ?? 'Not tracked';
  return v;
};

function List({ resource, def }: { resource: string; def: Resource }) {
  const { data, error, filter, set, setPage } = useList(`/${resource}`);
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">{def.label}</h1>
        <Search value={filter.q} onChange={(v) => set('q', v)} />
        {def.filters?.map((f) => <Filter key={f.key} f={f} value={filter[f.key]} onChange={(v) => set(f.key, v)} />)}
        {!def.fixed && <Link href={`/admin/${resource}/new`} className="btn btn-solid">Add {def.singular}</Link>}
      </div>
      <p role="alert" className="text-chili">{error}</p>
      {!data && !error && <p>Loading…</p>}
      {data && (
        <>
          <div className="overflow-x-auto">
            <table className="sheet">
              <thead><tr>{def.columns.map((c) => <th key={c} scope="col" className="capitalize">{c.split('.')[0]}</th>)}</tr></thead>
              <tbody>
                {data.rows.map((r: any) => (
                  <tr key={r._id}>
                    {def.columns.map((c, i) => (
                      <td key={c}>{i === 0 ? <Link href={`/admin/${resource}/${r._id}`} className="link">{cell(r, c) || '(untitled)'}</Link> : cell(r, c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.rows.length === 0 && <p className="py-4">Nothing matches.</p>}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
