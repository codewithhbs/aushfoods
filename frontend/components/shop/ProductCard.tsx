'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { inr, type ShopItem } from '@/lib/types';
import { Icon } from '../Icon';
import { useCart } from './CartProvider';
import { WishButton } from './WishButton';

export function ProductCard({ p, t, from, outOfStock }: { p: ShopItem; t: any; from: string; outOfStock: string }) {
  const { add, ready } = useCart();
  const [open, setOpen] = useState(false);
  const [packIdx, setPackIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);

  const mrp = p.packs[0]?.mrp;
  const off = mrp && mrp > p.fromPrice ? Math.round((1 - p.fromPrice / mrp) * 100) : 0;
  const selected = p.packs[packIdx] || p.packs[0];
  const inStock = selected && (selected.stock === null || selected.stock > 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  async function addToBag() {
    if (!selected) return;
    setBusy(true);
    try {
      await add(selected.id, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-[0_4px_16px_rgb(7_28_31/0.04)] transition-all hover:-translate-y-1 hover:border-green hover:shadow-[0_14px_28px_rgb(7_28_31/0.1)]">
        <div className="relative">
          <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3] bg-mint">
            {p.image?.url && <Image src={p.image.url} alt="" fill sizes="(min-width: 768px) 25vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
          </Link>

          <span className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1">
            {off > 0 ? (
              <span className="rounded-full bg-chili px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">{off}% OFF</span>
            ) : p.inStock ? (
              <span className="rounded-full bg-green px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">In Stock</span>
            ) : (
              <span className="rounded-full bg-ink px-2.5 py-0.5 text-[11px] font-bold text-white">{outOfStock}</span>
            )}
          </span>

          <WishButton slug={p.slug} name={p.name} className="absolute! top-2.5 right-2.5 size-9!" />

          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">
            <span className="text-gold" aria-hidden="true">★</span>
            <span>{p.packs.length > 1 ? `${p.packs.length} Packs` : p.packs[0]?.label || 'Pure'}</span>
          </span>

          <button
            type="button"
            aria-label={`Quick view ${p.name}`}
            onClick={() => { setPackIdx(0); setQty(1); setAdded(false); setOpen(true); }}
            className="absolute right-2.5 bottom-2.5 flex size-9 cursor-pointer items-center justify-center rounded-full bg-green text-white shadow-md transition-transform hover:scale-105 hover:bg-green-deep"
          >
            <Icon name="cart" size={16} />
          </button>
        </div>

        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          <p className="line-clamp-1 text-[11px] font-bold uppercase tracking-wider text-muted">{p.category}</p>
          <h3 className="mt-1 line-clamp-2 font-sans text-sm font-extrabold tracking-tight text-ink sm:text-[15px]">
            <Link href={`/shop/${p.slug}`} className="hover:text-green">{p.name}</Link>
          </h3>

          <p className="mt-2 text-lg font-extrabold text-green tabular-nums">
            {p.packs.length > 1 && <span className="text-xs font-normal text-muted">{from} </span>}
            {inr(p.fromPrice)}
            {off > 0 && <s className="ml-2 text-sm font-normal text-muted">{inr(mrp!)}</s>}
          </p>

          <div className="mt-auto pt-2.5">
            <span className="inline-flex max-w-full items-center gap-1.5 truncate rounded-lg border border-gold/40 bg-gold/12 px-2.5 py-1 text-[11px] font-bold text-[#7a5800]">
              {p.packs.length > 1
                ? `Packs: ${p.packs.slice(0, 3).map((x) => x.label).join(' · ')}`
                : `Pack: ${p.packs[0]?.label || 'Standard'}`}
            </span>
          </div>
        </div>
      </article>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby={`qv-${p.slug}`}>
          <div className="fixed inset-0 bg-ink/60 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="relative z-10 grid w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl md:grid-cols-[1fr_1.15fr]">
            <div className="relative aspect-square bg-mint md:aspect-auto md:min-h-[24rem]">
              {p.image?.url && <Image src={p.image.url} alt={p.name} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />}
            </div>

            <div className="flex flex-col p-6 sm:p-7">
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-muted">
                  <span>{p.category}</span>
                  <span className="text-gold">★</span>
                  <span className="text-ink">Lab Tested</span>
                </p>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setOpen(false)}
                  className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-line text-muted transition-colors hover:bg-tint hover:text-ink"
                >
                  ✕
                </button>
              </div>

              <h2 id={`qv-${p.slug}`} className="mt-2 font-sans text-xl font-extrabold text-ink sm:text-2xl">{p.name}</h2>

              {selected && (
                <div className="mt-3">
                  <p className="text-2xl font-extrabold text-ink tabular-nums">
                    {inr(selected.price)}
                    {selected.mrp && selected.mrp > selected.price && (
                      <s className="ml-2 text-base font-normal text-muted">{inr(selected.mrp)}</s>
                    )}
                  </p>
                  <p className="text-xs text-muted">Inclusive of packaging · GST calculated at checkout</p>
                </div>
              )}

              {p.packs.length > 0 && (
                <div className="mt-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold uppercase tracking-wider text-muted">Select option — <strong className="text-ink">{selected?.label}</strong></span>
                    <span className={`font-bold ${inStock ? 'text-green' : 'text-chili'}`}>
                      {inStock ? 'In stock' : outOfStock}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {p.packs.map((pk, idx) => {
                      const active = idx === packIdx;
                      const avail = pk.stock === null || pk.stock > 0;
                      return (
                        <button
                          key={pk.id}
                          type="button"
                          disabled={!avail}
                          onClick={() => setPackIdx(idx)}
                          style={{
                            backgroundColor: active ? '#1f1f1f' : '#ffffff',
                            borderColor: active ? '#1f1f1f' : '#d5d9d2',
                            color: active ? '#ffffff' : '#1f1f1f',
                          }}
                          className="cursor-pointer rounded-xl border px-4 py-2 text-left text-xs transition-all disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span className="block font-bold">{pk.label} {active && '✓'}</span>
                          <span className="block text-[11px] tabular-nums" style={{ color: active ? 'rgba(255,255,255,0.82)' : '#76756d' }}>{inr(pk.price)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="inline-flex h-11 shrink-0 items-center divide-x divide-[#dfe6d8] overflow-hidden rounded-xl border border-[#cfd6ca] bg-[#f8faf6]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={qty <= 1}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-lg font-bold text-ink transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                  >−</button>
                  <span className="flex h-full w-12 items-center justify-center bg-white text-sm font-extrabold text-ink tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={selected?.stock !== null && selected?.stock !== undefined && qty >= selected.stock}
                    onClick={() => setQty((q) => (selected?.stock != null ? Math.min(selected.stock, q + 1) : q + 1))}
                    className="flex h-full w-11 cursor-pointer items-center justify-center text-lg font-bold text-ink transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-40"
                  >+</button>
                </div>

                <button
                  type="button"
                  disabled={!ready || busy || !inStock}
                  onClick={addToBag}
                  style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#5b8c51', borderColor: '#5b8c51', color: '#ffffff' }}
                  className="btn btn-solid h-11 min-w-[10rem] flex-1"
                >
                  <Icon name="cart" size={16} />
                  <span>{added ? t.added || 'Added to cart!' : busy ? 'Adding…' : t.add || 'Add to Cart'}</span>
                </button>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[#eef2ea] pt-4 text-xs text-muted">
                <span className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Icon name="truck" size={14} /> Fast Dispatch</span>
                  <span className="inline-flex items-center gap-1"><Icon name="shield" size={14} /> Secure Pay</span>
                </span>
                <Link href={`/shop/${p.slug}`} className="font-bold text-ink hover:text-green">
                  View Full Details →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
