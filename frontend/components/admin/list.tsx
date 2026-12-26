'use client';
import { useEffect, useState } from 'react';
import { api } from './api';

export const when = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

/** Loads one filtered page from the API. Changing a filter returns to page 1. */
export function useList<T = any>(path: string, initial: Record<string, string> = {}) {
  const [filter, setFilter] = useState<Record<string, string>>(initial);
  const [page, setPage] = useState(1);
  const [data, setData] = useState<{ rows: T[]; total: number; page: number; pages: number } | null>(null);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const query = new URLSearchParams(Object.entries(filter).filter(([, v]) => v)).toString();

  useEffect(() => {
    let current = true;
    const id = setTimeout(() => {
      api(`${path}?${query}&page=${page}`)
        .then((d) => { if (current) { setData(d); setError(''); } })
        .catch((e) => current && setError(e.message));
    }, filter.q ? 250 : 0); // wait for typing to pause
    return () => { current = false; clearTimeout(id); };
  }, [path, query, page, tick]);

  return {
    data, error, filter, page, setPage,
    set: (k: string, v: string) => { setPage(1); setFilter((f) => ({ ...f, [k]: v })); },
    reload: () => setTick((n) => n + 1),
  };
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (n: number) => void }) {
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span>Page {page} of {pages} · {total} total</span>
      <button type="button" className="btn btn-outline" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}

export function Search({ value, onChange, placeholder = 'Search' }: { value?: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input type="search" aria-label={placeholder} placeholder={placeholder} className="field w-full sm:max-w-64" value={value || ''} onChange={(e) => onChange(e.target.value)} />;
}

export function Select({ label, value, onChange, options }: { label: string; value?: string; onChange: (v: string) => void; options: (string | [string, string])[] }) {
  return (
    <select aria-label={label} className="field w-full sm:max-w-48" value={value || ''} onChange={(e) => onChange(e.target.value)}>
      <option value="">{label}</option>
      {options.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{t}</option>; })}
    </select>
  );
}
