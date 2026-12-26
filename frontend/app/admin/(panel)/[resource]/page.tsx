'use client';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, Select, useList } from '@/components/admin/list';
import { resources, type Resource } from '@/components/admin/resources';
import { AdminPageHeader, ConfirmModal, EmptyState, StatusBadge } from '@/components/admin/ui';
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

const TOGGLE_COLS = new Set(['inShop', 'published', 'active']);

function ColumnSwitch({
  checked,
  busy,
  label,
  onToggle,
}: {
  checked: boolean;
  busy: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={busy}
      onClick={onToggle}
      className="inline-flex cursor-pointer items-center gap-2 disabled:cursor-wait disabled:opacity-60"
    >
      <span
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-green' : 'bg-[#cfd6ca]'
        }`}
      >
        <span
          className={`inline-block size-3.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-4.5' : 'translate-x-1'
          }`}
        />
      </span>
      <span className={`text-xs font-bold ${checked ? 'text-green-deep' : 'text-muted'}`}>
        {busy ? '…' : checked ? 'On' : 'Off'}
      </span>
    </button>
  );
}

const cell = (row: any, key: string) => {
  const v = key.split('.').reduce((o, k) => o?.[k], row);
  if (typeof v === 'boolean') return <StatusBadge value={v ? 'Yes' : 'No'} />;
  if (key === 'price') return <span className="font-bold tabular-nums">{inr(v)}</span>;
  if (key === 'stock') return v ?? <span className="text-xs text-muted">Not tracked</span>;
  return v;
};

function List({ resource, def }: { resource: string; def: Resource }) {
  const { data, error, filter, set, setPage, reload } = useList(`/${resource}`);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');
  const [delTarget, setDelTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);

  async function toggleField(row: any, field: string) {
    const key = `${row._id}:${field}`;
    setBusyKey(key);
    setActionError('');
    try {
      await api(`/${resource}/${row._id}`, 'PUT', { [field]: !row[field] });
      reload();
    } catch (e) {
      setActionError((e as Error).message);
    }
    setBusyKey(null);
  }

  async function removeRow() {
    if (!delTarget) return;
    setDeleting(true);
    setActionError('');
    try {
      await api(`/${resource}/${delTarget._id}`, 'DELETE');
      setDelTarget(null);
      reload();
    } catch (e) {
      setActionError((e as Error).message);
    }
    setDeleting(false);
  }

  return (
    <>
      <AdminPageHeader
        title={<>{def.label} {data && <span className="ml-1 text-base font-semibold text-muted">({data.total})</span>}</>}
        actions={!def.fixed ? <Link href={`/admin/${resource}/new`} className="btn btn-solid">+ Add {def.singular}</Link> : undefined}
      />

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder={`Search ${def.label.toLowerCase()}…`} />
        {def.filters?.map((f) => <Filter key={f.key} f={f} value={filter[f.key]} onChange={(v) => set(f.key, v)} />)}
      </div>

      {(error || actionError) && (
        <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">
          {error || actionError}
        </p>
      )}
      {!data && !error && <div className="card h-48 animate-pulse bg-white/70" />}

      {data && (
        <>
          {data.rows.length === 0 ? (
            <EmptyState
              title={`No ${def.label.toLowerCase()} match`}
              description="Try adjusting your search or filters."
              action={!def.fixed ? <Link href={`/admin/${resource}/new`} className="btn btn-solid">+ Add {def.singular}</Link> : undefined}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="sheet">
                <thead>
                  <tr>
                    {def.columns.map((c) => <th key={c} scope="col">{c === 'inShop' ? 'In Shop' : c.split('.')[0]}</th>)}
                    <th scope="col" className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((r: any) => (
                    <tr key={r._id}>
                      {def.columns.map((c, i) => {
                        if (TOGGLE_COLS.has(c)) {
                          return (
                            <td key={c}>
                              <ColumnSwitch
                                checked={Boolean(r[c])}
                                busy={busyKey === `${r._id}:${c}`}
                                label={`Toggle ${c} for ${r[def.title] || def.singular}`}
                                onToggle={() => toggleField(r, c)}
                              />
                            </td>
                          );
                        }
                        return (
                          <td key={c}>
                            {i === 0
                              ? <Link href={`/admin/${resource}/${r._id}`} className="link font-bold">{cell(r, c) || '(untitled)'}</Link>
                              : cell(r, c)}
                          </td>
                        );
                      })}
                      <td className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Link href={`/admin/${resource}/${r._id}`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">
                            Edit
                          </Link>
                          {!def.fixed && (
                            <button
                              type="button"
                              onClick={() => { setActionError(''); setDelTarget(r); }}
                              className="btn h-8! min-h-0! border-chili/30 bg-chili/5 px-2.5! text-xs! text-chili hover:bg-chili hover:text-white"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}

      <ConfirmModal
        open={!!delTarget}
        title={`Delete ${def.singular}?`}
        message={`Are you sure you want to delete "${delTarget?.[def.title] || `this ${def.singular}`}"? This cannot be undone.`}
        confirmLabel={`Delete ${def.singular}`}
        busy={deleting}
        onClose={() => !deleting && setDelTarget(null)}
        onConfirm={removeRow}
      />
    </>
  );
}
