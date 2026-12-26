'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { inr } from '@/lib/types';
import { Icon } from './Icon';
import { WishButton } from './shop/WishButton';

export interface Row {
  slug: string;
  name: string;
  href: string;
  form?: string;
  keySpec?: string;
  summary?: string;
  price?: number;
  image?: { url?: string; alt?: string };
}

export function ProductTable({ rows, labels }: { rows: Row[]; labels: any }) {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState('');
  const [quick, setQuick] = useState<Row | null>(null);

  useEffect(() => {
    if (!quick) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setQuick(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quick]);

  const needle = q.trim().toLowerCase();
  const forms = [...new Set(rows.map((r) => r.form).filter(Boolean) as string[])].sort();
  const match = (r: Row) => (!form || r.form === form) && (!needle || [r.name, r.form, r.keySpec, r.summary].join(' ').toLowerCase().includes(needle));
  const found = rows.filter(match);
  const count = found.length;
  const pages = Math.max(1, Math.ceil(count / 12));
  const current = Math.min(page, pages);
  // Every row stays in the HTML for search engines; other pages are only hidden.
  const visible = new Set(found.slice((current - 1) * 12, current * 12).map((r) => r.slug));

  return (
    <>
      <div className="card flex flex-wrap items-end gap-3 p-4">
        <label htmlFor="search" className="label mb-0 min-w-0 flex-1">{labels.search}
          <input id="search" type="search" placeholder="Search ingredients, specs, or form…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="field mt-1" />
        </label>
        {forms.length > 1 && (
          <select aria-label={labels.form} value={form} onChange={(e) => { setForm(e.target.value); setPage(1); }} className="field w-full sm:max-w-xs">
            <option value="">{labels.form}</option>
            {forms.map((x) => <option key={x}>{x}</option>)}
          </select>
        )}
      </div>

      <p role="status" className="mt-5 text-sm font-semibold text-muted">{count} {labels.products}</p>

      <ul className="mt-4 grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {rows.map((r) => (
          <li key={r.slug} hidden={!visible.has(r.slug)}>
            <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e3e8de] bg-white shadow-xs transition-all hover:-translate-y-1 hover:border-green/50 hover:shadow-lg">
              <div className="relative">
                <Link href={r.href} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] bg-mint">
                  {r.image?.url && <Image src={r.image.url} alt="" fill sizes="(min-width: 1024px) 23vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                </Link>

                {/* Top-left badge */}
                <span className="absolute top-2.5 left-2.5 rounded-full bg-green px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                  {r.price ? 'In Shop' : 'Export Grade'}
                </span>

                {/* Top-right wishlist */}
                <WishButton slug={r.slug} name={r.name} className="absolute! top-2.5 right-2.5 size-9!" />

                {/* Bottom-left spec/rating pill */}
                <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[65%] items-center gap-1 truncate rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm backdrop-blur-xs">
                  <span className="text-gold" aria-hidden="true">★</span>
                  <span className="truncate">{r.form || 'Lab Tested'}</span>
                </span>

                {/* Bottom-right Quick View / Cart icon */}
                <button
                  type="button"
                  aria-label={`Quick view ${r.name}`}
                  onClick={() => setQuick(r)}
                  className="absolute right-2.5 bottom-2.5 flex size-9 cursor-pointer items-center justify-center rounded-full bg-green text-white shadow-md transition-transform hover:scale-105 hover:bg-green-deep"
                >
                  <Icon name="cart" size={16} />
                </button>
              </div>

              <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                <h3 className="line-clamp-2 font-sans text-sm font-extrabold uppercase tracking-tight text-ink sm:text-[15px]">
                  <Link href={r.href} className="hover:text-green">{r.name}</Link>
                </h3>

                <p className="mt-2 text-lg font-extrabold text-green tabular-nums">
                  {r.price ? inr(r.price) : <span className="text-sm font-bold text-green-deep">{labels.onRequest || 'Quote on request'}</span>}
                </p>

                <div className="mt-auto pt-2.5">
                  <span className="inline-flex max-w-full items-center truncate rounded-lg border border-gold/40 bg-gold/12 px-2.5 py-1 text-[11px] font-bold text-[#7a5800]">
                    {r.keySpec || r.summary || 'Bulk & Sample Available'}
                  </span>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={current <= 1}
            onClick={() => { setPage(current - 1); document.getElementById('search')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink transition-all hover:border-green hover:bg-mint hover:text-green-deep disabled:cursor-not-allowed disabled:border-line/70 disabled:bg-cream/60 disabled:text-muted/60"
          >
            <span aria-hidden="true">←</span>
            <span>{labels.previous || 'Prev'}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                aria-current={n === current ? 'page' : undefined}
                onClick={() => { setPage(n); document.getElementById('search')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                className={`inline-flex h-10 min-w-10 cursor-pointer items-center justify-center rounded-full border px-3 text-sm font-bold tabular-nums transition-all ${
                  n === current
                    ? 'border-green bg-green text-white shadow-sm'
                    : 'border-line bg-white text-ink hover:border-green hover:bg-mint hover:text-green-deep'
                }`}
              >
                {n}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={current >= pages}
            onClick={() => { setPage(current + 1); document.getElementById('search')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-bold text-ink transition-all hover:border-green hover:bg-mint hover:text-green-deep disabled:cursor-not-allowed disabled:border-line/70 disabled:bg-cream/60 disabled:text-muted/60"
          >
            <span>{labels.next || 'Next'}</span>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
      )}
      {count === 0 && <p className="py-6 text-muted">{labels.noResults}</p>}
      <p className="mt-6"><Link href="/get-quote" className="link">{labels.askUnlisted}</Link></p>

      {/* Quick View Modal */}
      {quick && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="qv-title">
          <div className="fixed inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={() => setQuick(null)} aria-hidden="true" />
          <div className="relative z-10 grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[1fr_1.15fr]">
            <div className="relative aspect-square bg-mint md:aspect-auto md:min-h-[24rem]">
              {quick.image?.url && <Image src={quick.image.url} alt={quick.name} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />}
            </div>

            <div className="flex flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted">
                  <span>{quick.form || 'Food Ingredient'}</span>
                  <span className="text-gold">★</span>
                  <span className="text-ink">Export Grade</span>
                </p>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setQuick(null)}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-tint hover:text-ink"
                >
                  ✕
                </button>
              </div>

              <h2 id="qv-title" className="mt-2 font-sans text-xl font-extrabold text-ink sm:text-2xl">{quick.name}</h2>

              <div className="mt-3">
                {quick.price ? (
                  <>
                    <p className="text-2xl font-extrabold text-ink tabular-nums">{inr(quick.price)}</p>
                    <p className="text-xs text-muted">Retail &amp; sample pack pricing</p>
                  </>
                ) : (
                  <p className="text-base font-bold text-green-deep">{labels.onRequest || 'Bulk quote on request'}</p>
                )}
              </div>

              {(quick.summary || quick.keySpec) && (
                <p className="mt-4 text-sm leading-relaxed text-muted">{quick.summary || quick.keySpec}</p>
              )}

              {quick.keySpec && quick.summary && (
                <p className="mt-3 rounded-xl border border-gold/40 bg-gold/10 px-3 py-2 text-xs font-semibold text-[#7a5800]">
                  <strong>Key Spec:</strong> {quick.keySpec}
                </p>
              )}

              <div className="mt-auto pt-6">
                <div className="flex flex-wrap gap-2.5">
                  {quick.price ? (
                    <Link href={`/shop/${quick.slug}`} className="btn btn-solid flex-1">
                      <Icon name="cart" size={16} /> Select Pack &amp; Buy
                    </Link>
                  ) : null}
                  <Link href={`/get-quote?product=${quick.slug}`} className={`btn ${quick.price ? 'btn-outline' : 'btn-solid flex-1'}`}>
                    {labels.getQuote || 'Get Bulk Quote'}
                  </Link>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ea] pt-3 text-xs text-muted">
                  <span className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1"><Icon name="truck" size={14} /> Pan-India &amp; Export</span>
                    <span className="inline-flex items-center gap-1"><Icon name="shield" size={14} /> Lab COA</span>
                  </span>
                  <Link href={quick.href} className="font-bold text-ink hover:text-green">
                    View Full Details →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
