'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, useList } from '@/components/admin/list';
import { inr } from '@/lib/types';

interface Line { packId: string; name: string; label: string; price: number; tax: number; stock: number | null; qty: number }
const money = (n: number) => Math.round(n * 100) / 100;

export default function Pos() {
  const items = useList('/pos/items');
  const [lines, setLines] = useState<Line[]>([]);
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState('cash');
  const [who, setWho] = useState('');
  const [found, setFound] = useState<any[]>([]);
  const [customer, setCustomer] = useState<any>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const requestId = useRef('');

  useEffect(() => {
    if (who.trim().length < 3) return setFound([]);
    const id = setTimeout(() => api(`/users?limit=5&q=${encodeURIComponent(who)}`).then((d) => setFound(d.rows)).catch(() => {}), 250);
    return () => clearTimeout(id);
  }, [who]);

  // A new key whenever the sale changes, so a repeated click cannot bill twice.
  useEffect(() => { requestId.current = crypto.randomUUID(); }, [lines, discount, customer, method]);

  const add = (p: any) => {
    setDone(null);
    setLines((l) => l.some((x) => x.packId === p._id)
      ? l.map((x) => (x.packId === p._id ? { ...x, qty: x.qty + 1 } : x))
      : [...l, { packId: p._id, name: p.product?.name, label: p.label, price: p.price, tax: p.product?.taxPercent || 0, stock: p.stock, qty: 1 }]);
  };

  const subtotal = money(lines.reduce((s, l) => s + l.price * l.qty, 0));
  const off = Math.min(discount, subtotal);
  const tax = money(lines.reduce((s, l) => s + (l.price * l.qty * (subtotal ? (subtotal - off) / subtotal : 0) * l.tax) / 100, 0));
  const total = money(subtotal - off + tax);

  async function newCustomer() {
    setError('');
    const name = window.prompt('Customer name');
    if (!name) return;
    try {
      setCustomer(await api('/users?from=pos', 'POST', { phone: who, name }));
      setWho('');
    } catch (e) {
      const x = e as Error & { fields?: Record<string, string> };
      setError(x.fields ? Object.values(x.fields).join('. ') : x.message);
    }
  }

  async function charge() {
    setBusy(true);
    setError('');
    try {
      const order = await api('/pos/orders', 'POST', { items: lines.map(({ packId, qty }) => ({ packId, qty })), userId: customer?._id, discount: off, paymentMethod: method, requestId: requestId.current });
      setDone(order);
      setLines([]);
      setDiscount(0);
      setCustomer(null);
      items.reload();
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <section>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-2xl">Point of sale</h1>
          <Search value={items.filter.q} onChange={(v) => items.set('q', v)} placeholder="Product or SKU" />
        </div>
        <p role="alert" className="text-chili">{items.error}</p>
        {items.data && (
          <>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {items.data.rows.map((p: any) => (
                <li key={p._id}>
                  <button type="button" onClick={() => add(p)} disabled={p.stock === 0} className="card h-full w-full cursor-pointer p-3 text-left hover:border-green disabled:cursor-not-allowed disabled:opacity-50">
                    <span className="block font-semibold">{p.product?.name}</span>
                    <span className="block text-sm text-muted">{p.label} · {p.stock === null ? 'stock not tracked' : `${p.stock} in stock`}</span>
                    <span className="mt-1 block font-serif text-lg">{inr(p.price)}</span>
                  </button>
                </li>
              ))}
            </ul>
            {items.data.rows.length === 0 && <p className="py-4">Nothing found. <Link href="/admin/products" className="link">Add variants on a product</Link></p>}
            <Pager page={items.data.page} pages={items.data.pages} total={items.data.total} onPage={items.setPage} />
          </>
        )}
      </section>

      <aside className="card h-fit p-4 xl:sticky xl:top-20">
        <h2 className="text-xl">Bill</h2>
        {done && <p role="status" className="my-3 border-l-4 border-green bg-white p-3">Sale {done.number}, {inr(done.total)}. <Link href={`/admin/orders/${done._id}`} className="link">View</Link> · <a href={`/api/admin/orders/${done._id}/invoice`} className="link">Invoice PDF</a></p>}

        <div className="my-3">
          {customer ? (
            <p>{customer.name || customer.phone} · {customer.phone} <button type="button" className="cursor-pointer underline" onClick={() => setCustomer(null)}>Change</button></p>
          ) : (
            <>
              <label className="label">Customer (leave empty for walk-in)<input value={who} onChange={(e) => setWho(e.target.value)} placeholder="Phone or name" className="field mt-1" /></label>
              {found.map((u) => <button key={u._id} type="button" className="block w-full cursor-pointer border-b border-line bg-white p-2 text-left" onClick={() => { setCustomer(u); setWho(''); }}>{u.name || 'No name'} · {u.phone}</button>)}
              {/^\+?[\d\s-]{10,}$/.test(who) && found.length === 0 && <button type="button" className="link cursor-pointer" onClick={newCustomer}>Create customer with this number</button>}
            </>
          )}
        </div>

        {lines.length === 0 ? <p className="text-muted">Tap a product to add it.</p> : (
          <ul>
            {lines.map((l) => (
              <li key={l.packId} className="flex items-center gap-2 border-b border-line py-2">
                <span className="mr-auto">{l.name}<span className="block text-sm text-muted">{l.label} · {inr(l.price)}</span></span>
                <input type="number" min={1} max={l.stock ?? 10000} value={l.qty} aria-label={`Quantity of ${l.name}`} className="field w-20" onChange={(e) => setLines((all) => all.map((x) => (x.packId === l.packId ? { ...x, qty: Math.max(1, Math.floor(Number(e.target.value)) || 1) } : x)))} />
                <button type="button" aria-label={`Remove ${l.name}`} className="size-9 cursor-pointer text-chili" onClick={() => setLines((all) => all.filter((x) => x.packId !== l.packId))}>✕</button>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="label">Discount ₹<input type="number" min={0} value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))} className="field mt-1" /></label>
          <label className="label">Paid by
            <select value={method} onChange={(e) => setMethod(e.target.value)} className="field mt-1">
              <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank">Bank transfer</option>
            </select>
          </label>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-y-1">
          <dt>Subtotal</dt><dd className="text-right">{inr(subtotal)}</dd>
          <dt>Tax</dt><dd className="text-right">{inr(tax)}</dd>
          <dt className="text-lg font-semibold">Total</dt><dd className="text-right text-lg font-semibold">{inr(total)}</dd>
        </dl>
        <p role="alert" className="mt-2 text-chili">{error}</p>
        <button type="button" className="btn btn-solid mt-3 w-full" disabled={busy || !lines.length} onClick={charge}>Complete sale</button>
      </aside>
    </div>
  );
}
