'use client';
import Image from 'next/image';
import Link from 'next/link';
import { inr } from '@/lib/types';
import { useState } from 'react';

export interface Row { slug: string; name: string; href: string; form?: string; keySpec?: string; summary?: string; price?: number; image?: { url?: string; alt?: string } }

export function ProductTable({ rows, labels }: { rows: Row[]; labels: any }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState('');
  const needle = q.trim().toLowerCase();
  const forms = [...new Set(rows.map((r) => r.form).filter(Boolean) as string[])].sort();
  const match = (r: Row) => (!form || r.form === form) && (!needle || [r.name, r.form, r.keySpec, r.summary].join(' ').toLowerCase().includes(needle));
  const found = rows.filter(match);
  const count = found.length;
  const pages = Math.max(1, Math.ceil(count / 10));
  const current = Math.min(page, pages);
  // Every row stays in the HTML for search engines; other pages are only hidden.
  const visible = new Set(found.slice((current - 1) * 10, current * 10).map((r) => r.slug));

  return (
    <>
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <label htmlFor="search" className="label mb-0 min-w-0 flex-1">{labels.search}
          <input id="search" type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="field mt-1" />
        </label>
        {forms.length > 1 && (
          <select aria-label={labels.form} value={form} onChange={(e) => { setForm(e.target.value); setPage(1); }} className="field max-w-xs">
            <option value="">{labels.form}</option>
            {forms.map((x) => <option key={x}>{x}</option>)}
          </select>
        )}
      </div>
      <p role="status" className="mt-4 text-sm text-muted">{count} {labels.products}</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {rows.map((r) => (
          <li key={r.slug} hidden={!visible.has(r.slug)}>
            <article className="card group flex h-full flex-col overflow-hidden">
              <Link href={r.href} tabIndex={-1} aria-hidden="true" className="relative block h-32 bg-mint sm:h-44">
                {r.image?.url && <Image src={r.image.url} alt="" fill sizes="(min-width: 1024px) 23vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
              </Link>
              <div className="flex flex-1 flex-col p-3 sm:p-4">
                <h3 className="font-sans text-base font-bold leading-snug"><Link href={r.href} className="hover:text-green">{r.name}</Link></h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted">{r.summary || r.keySpec || r.form || labels.onRequest}</p>
                <div className="mt-auto pt-3">
                  {r.price ? (
                    <>
                      <p className="text-lg font-extrabold">{inr(r.price)}</p>
                      <Link href={`/shop/${r.slug}`} className="btn btn-solid mt-2 w-full px-2! text-sm">{labels.buy || 'Buy now'}<span className="sr-only">: {r.name}</span></Link>
                      <Link href={`/get-quote?product=${r.slug}`} className="link mt-2 block text-center text-sm">{labels.getQuote}<span className="sr-only">: {r.name}</span></Link>
                    </>
                  ) : (
                    <Link href={`/get-quote?product=${r.slug}`} className="btn btn-solid w-full px-2! text-sm">{labels.getQuote}<span className="sr-only">: {r.name}</span></Link>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-6 flex items-center gap-3">
          <button type="button" className="btn btn-outline" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
          <span>{current} / {pages}</span>
          <button type="button" className="btn btn-outline" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
        </nav>
      )}
      {count === 0 && <p className="py-6">{labels.noResults}</p>}
      <p className="mt-6"><Link href="/get-quote" className="link">{labels.askUnlisted}</Link></p>
    </>
  );
}
