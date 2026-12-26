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
  const params = new URLSearchParams(Object.entries(filter).filter(([, v]) => v));
  params.set('page', String(page));
  const query = params.toString();

  useEffect(() => {
    let current = true;
    const id = setTimeout(() => {
      api(`${path}?${query}`)
        .then((d) => { if (current) { setData(d); setError(''); } })
        .catch((e) => current && setError(e.message));
    }, filter.q ? 250 : 0); // wait for typing to pause
    return () => { current = false; clearTimeout(id); };
  }, [path, query, tick]);

  return {
    data, error, filter, page, setPage,
    set: (k: string, v: string) => { setPage(1); setFilter((f) => ({ ...f, [k]: v })); },
    reload: () => setTick((n) => n + 1),
  };
}

function pageRange(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '...')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) out.push('...');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('...');
  out.push(total);
  return out;
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (n: number) => void }) {
  const safePages = Math.max(1, pages);
  const items = pageRange(page, safePages);
  const pill = 'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full border px-2.5 text-xs font-bold tabular-nums transition-all';

  return (
    <nav aria-label="Pagination" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e3e8de] bg-white px-4 py-3 shadow-xs">
      <p className="text-xs font-semibold text-muted">
        Page <strong className="text-ink">{page}</strong> of <strong className="text-ink">{safePages}</strong> · <strong className="text-ink">{total}</strong> total
      </p>

      {safePages > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPage(page - 1)}
            className={`${pill} gap-1 border-[#cfd6ca] bg-white px-3.5 text-ink hover:border-green hover:bg-mint hover:text-green-deep disabled:cursor-not-allowed disabled:opacity-45`}
          >
            ← Prev
          </button>

          {items.map((n, idx) =>
            n === '...' ? (
              <span key={`e-${idx}`} className="px-1 text-xs font-bold text-muted" aria-hidden="true">…</span>
            ) : (
              <button
                key={n}
                type="button"
                aria-current={n === page ? 'page' : undefined}
                onClick={() => onPage(n)}
                className={`${pill} ${
                  n === page
                    ? 'border-green bg-green text-white shadow-xs'
                    : 'border-[#dfe6d8] bg-white text-ink hover:border-green hover:bg-mint hover:text-green-deep'
                }`}
              >
                {n}
              </button>
            ),
          )}

          <button
            type="button"
            disabled={page >= safePages}
            onClick={() => onPage(page + 1)}
            className={`${pill} gap-1 border-[#cfd6ca] bg-white px-3.5 text-ink hover:border-green hover:bg-mint hover:text-green-deep disabled:cursor-not-allowed disabled:opacity-45`}
          >
            Next →
          </button>
        </div>
      )}
    </nav>
  );
}

export function Search({ value, onChange, placeholder = 'Search' }: { value?: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="relative w-full sm:max-w-72">
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        className="field w-full pl-9! pr-8!"
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute top-1/2 right-2.5 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-xs font-bold text-muted hover:bg-line hover:text-ink"
        >
          ×
        </button>
      )}
    </div>
  );
}

export function Select({ label, value, onChange, options }: { label: string; value?: string; onChange: (v: string) => void; options: (string | [string, string])[] }) {
  return (
    <select
      aria-label={label}
      className="field w-full cursor-pointer bg-white sm:max-w-52"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{label}</option>
      {options.map((o) => {
        const [v, t] = Array.isArray(o) ? o : [o, o];
        return <option key={v} value={v}>{t}</option>;
      })}
    </select>
  );
}
