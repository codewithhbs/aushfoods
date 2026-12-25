'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { inr, type ShopPack } from '@/lib/types';
import { useCart } from './CartProvider';

const available = (p: ShopPack) => p.stock === null || p.stock > 0;

export function AddToCart({ packs, optionNames, t }: { packs: ShopPack[]; optionNames: string[]; t: any }) {
  const { add, ready } = useCart();
  const router = useRouter();
  const [id, setId] = useState((packs.find(available) || packs[0]).id);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<{ busy?: boolean; error?: string }>({});
  const pack = packs.find((p) => p.id === id)!;

  // Keep the other choices where that combination exists, else take the nearest variant.
  function choose(index: number, value: string) {
    const wanted = pack.options.map((v, i) => (i === index ? value : v));
    const score = (p: ShopPack) => p.options.filter((v, i) => v === wanted[i]).length + (available(p) ? 0.5 : 0);
    setId(packs.filter((p) => p.options[index] === value).sort((a, b) => score(b) - score(a))[0].id);
    setState({});
  }

  async function submit(e: React.FormEvent, buy = false) {
    e.preventDefault();
    setState({ busy: true });
    try {
      await add(id, qty);
      setState({});
      if (buy) router.push('/cart');
    } catch (err) {
      setState({ error: (err as Error).message });
    }
  }

  return (
    <form onSubmit={submit} className="mt-5 border-t border-line pt-5" id="buy">
      {optionNames.map((name, i) => (
        <fieldset key={name} className="mb-3">
          <legend className="label">{name}</legend>
          <div className="flex flex-wrap gap-2">
            {[...new Set(packs.map((p) => p.options[i]).filter(Boolean))].map((value) => {
              const exists = packs.some((p) => p.options[i] === value && available(p) && p.options.every((v, j) => j === i || v === pack.options[j]));
              return (
                <label key={value} className={`cursor-pointer rounded-lg border border-field px-4 py-2 has-checked:border-green has-checked:bg-tint has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-green ${exists ? '' : 'text-muted line-through'}`}>
                  <input type="radio" name={`option-${i}`} checked={pack.options[i] === value} onChange={() => choose(i, value)} className="sr-only" />
                  {value}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {pack.image && <img src={pack.image} alt={pack.label} className="mt-2 h-40 w-40 object-cover" />}
      <p className="mt-4 text-3xl font-extrabold">
        {inr(pack.price)}
        {!!pack.mrp && pack.mrp > pack.price && <s className="ml-3 text-lg font-normal text-muted">{inr(pack.mrp)}</s>}
      </p>
      <p className="text-sm text-muted">{t.taxNote}</p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="label mb-0 flex flex-col">{t.qty}
          <input type="number" min={1} max={pack.stock ?? 10000} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="field mt-1 w-28" />
        </label>
        <button className="btn btn-outline min-w-36 flex-1" disabled={!ready || state.busy || !available(pack)}>{available(pack) ? t.add : t.outOfStock}</button>
        {available(pack) && <button type="button" className="btn btn-solid min-w-36 flex-1" disabled={!ready || state.busy} onClick={(e) => submit(e, true)}>Buy now</button>}
      </div>
      {pack.stock !== null && pack.stock > 0 && pack.stock <= 10 && <p className="mt-2 text-sm font-semibold text-chili">Only {pack.stock} left in stock</p>}
      <p role="alert" className="text-chili">{state.error}</p>
    </form>
  );
}
