'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';
import { Pager, Search, useList } from '@/components/admin/list';
import { AdminPageHeader, EmptyState, Modal } from '@/components/admin/ui';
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
  const [custModal, setCustModal] = useState(false);
  const [custName, setCustName] = useState('');
  const [custError, setCustError] = useState('');
  const [custBusy, setCustBusy] = useState(false);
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

  async function createCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!custName.trim()) return;
    setCustBusy(true);
    setCustError('');
    try {
      setCustomer(await api('/users?from=pos', 'POST', { phone: who, name: custName.trim() }));
      setWho('');
      setCustName('');
      setCustModal(false);
    } catch (err) {
      const x = err as Error & { fields?: Record<string, string> };
      setCustError(x.fields ? Object.values(x.fields).join('. ') : x.message);
    }
    setCustBusy(false);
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
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
      <section className="min-w-0">
        <AdminPageHeader
          title="Point of sale"
          subtitle="Tap a pack to add it to the active bill."
          actions={<Search value={items.filter.q} onChange={(v) => items.set('q', v)} placeholder="Search product or SKU" />}
        />

        {items.error && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{items.error}</p>}

        {items.data && (
          <>
            <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {items.data.rows.map((p: any) => {
                const out = p.stock === 0;
                const low = p.stock !== null && p.stock > 0 && p.stock <= 5;
                return (
                  <li key={p._id}>
                    <button
                      type="button"
                      onClick={() => add(p)}
                      disabled={out}
                      className="card group flex h-full w-full cursor-pointer flex-col justify-between p-4 text-left transition-all hover:border-green disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-ink group-hover:text-green">{p.product?.name}</span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${out ? 'bg-chili/10 text-chili' : low ? 'bg-gold/20 text-[#8a6500]' : 'bg-mint text-green-deep'}`}>
                            {p.stock === null ? 'Unlimited' : out ? 'Out' : `${p.stock} left`}
                          </span>
                        </div>
                        <span className="mt-1 block text-xs font-medium text-muted">{p.label}{p.sku ? ` · ${p.sku}` : ''}</span>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-[#eef2ea] pt-2.5">
                        <span className="text-lg font-extrabold text-ink tabular-nums">{inr(p.price)}</span>
                        <span className="rounded-lg bg-mint px-2.5 py-1 text-xs font-bold text-green-deep group-hover:bg-green group-hover:text-white">+ Add</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
            {items.data.rows.length === 0 && (
              <EmptyState
                title="No matching POS items"
                description="Try another search or add variants to a product."
                action={<Link href="/admin/products" className="btn btn-outline">Manage products</Link>}
              />
            )}
            <Pager page={items.data.page} pages={items.data.pages} total={items.data.total} onPage={items.setPage} />
          </>
        )}
      </section>

      <aside className="card h-fit overflow-hidden xl:sticky xl:top-20">
        <div className="flex items-center justify-between border-b border-[#e3e8de] bg-[#0b2b0f] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Icon name="cart" size={18} className="text-gold" />
            <h2 className="text-base font-bold">Current bill</h2>
          </div>
          {lines.length > 0 && (
            <button type="button" onClick={() => setLines([])} className="cursor-pointer text-xs font-semibold text-white/70 hover:text-white">
              Clear ({lines.length})
            </button>
          )}
        </div>

        <div className="p-5">
          {done && (
            <div role="status" className="mb-4 rounded-xl border border-green/30 bg-mint p-3.5 text-sm">
              <p className="font-bold text-green-deep">Sale {done.number} completed · {inr(done.total)}</p>
              <div className="mt-1.5 flex gap-3 text-xs">
                <Link href={`/admin/orders/${done._id}`} className="link">View order</Link>
                <a href={`/api/admin/orders/${done._id}/invoice`} className="link">Download invoice PDF</a>
              </div>
            </div>
          )}

          <div className="mb-4 rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-3">
            {customer ? (
              <div className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <p className="font-bold text-ink">{customer.name || customer.phone}</p>
                  <p className="text-xs text-muted">{customer.phone}</p>
                </div>
                <button type="button" className="link cursor-pointer text-xs" onClick={() => setCustomer(null)}>Change</button>
              </div>
            ) : (
              <div>
                <label className="label text-xs text-muted">Customer (optional — leave empty for walk-in)
                  <input value={who} onChange={(e) => setWho(e.target.value)} placeholder="Search phone or name…" className="field mt-1" />
                </label>
                {found.length > 0 && (
                  <div className="mt-1 overflow-hidden rounded-lg border border-line bg-white shadow-sm">
                    {found.map((u) => (
                      <button key={u._id} type="button" className="block w-full cursor-pointer border-b border-line/60 px-3 py-2 text-left text-xs last:border-0 hover:bg-mint" onClick={() => { setCustomer(u); setWho(''); }}>
                        <span className="font-bold text-ink">{u.name || 'No name'}</span> · <span className="text-muted">{u.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
                {/^\+?[\d\s-]{10,}$/.test(who) && found.length === 0 && (
                  <button type="button" className="link mt-2 cursor-pointer text-xs" onClick={() => { setCustName(''); setCustError(''); setCustModal(true); }}>
                    + Create customer with this number
                  </button>
                )}
              </div>
            )}
          </div>

          {lines.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">Tap any product on the left to start billing.</p>
          ) : (
            <ul className="max-h-72 divide-y divide-[#eef2ea] overflow-y-auto pr-1">
              {lines.map((l) => (
                <li key={l.packId} className="flex items-center gap-2.5 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{l.name}</p>
                    <p className="text-xs text-muted">{l.label} · {inr(l.price)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Decrease ${l.name}`}
                      onClick={() => setLines((all) => all.map((x) => (x.packId === l.packId ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-md border border-line bg-tint text-sm font-bold hover:bg-mint"
                    >−</button>
                    <input
                      type="number"
                      min={1}
                      max={l.stock ?? 10000}
                      value={l.qty}
                      aria-label={`Quantity of ${l.name}`}
                      className="field h-7! min-h-0! w-12 px-1 text-center text-xs font-bold"
                      onChange={(e) => setLines((all) => all.map((x) => (x.packId === l.packId ? { ...x, qty: Math.max(1, Math.floor(Number(e.target.value)) || 1) } : x)))}
                    />
                    <button
                      type="button"
                      aria-label={`Increase ${l.name}`}
                      onClick={() => setLines((all) => all.map((x) => (x.packId === l.packId ? { ...x, qty: Math.min(l.stock ?? 10000, x.qty + 1) } : x)))}
                      className="flex size-7 cursor-pointer items-center justify-center rounded-md border border-line bg-tint text-sm font-bold hover:bg-mint"
                    >+</button>
                  </div>
                  <button type="button" aria-label={`Remove ${l.name}`} className="ml-1 flex size-7 cursor-pointer items-center justify-center rounded-md text-chili hover:bg-chili/10" onClick={() => setLines((all) => all.filter((x) => x.packId !== l.packId))}>✕</button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#eef2ea] pt-4">
            <label className="label text-xs">Discount ₹
              <input type="number" min={0} value={discount} onChange={(e) => setDiscount(Math.max(0, Number(e.target.value) || 0))} className="field mt-1" />
            </label>
            <label className="label text-xs">Payment method
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="field mt-1">
                <option value="cash">Cash</option><option value="upi">UPI</option><option value="card">Card</option><option value="bank">Bank transfer</option>
              </select>
            </label>
          </div>

          <dl className="mt-4 space-y-1.5 rounded-xl bg-[#f8faf6] p-3.5 text-sm">
            <div className="flex justify-between text-muted"><dt>Subtotal</dt><dd className="tabular-nums">{inr(subtotal)}</dd></div>
            {off > 0 && <div className="flex justify-between text-green-deep"><dt>Discount</dt><dd className="tabular-nums">−{inr(off)}</dd></div>}
            <div className="flex justify-between text-muted"><dt>Tax (GST)</dt><dd className="tabular-nums">{inr(tax)}</dd></div>
            <div className="flex justify-between border-t border-[#e3e8de] pt-2 text-base font-extrabold text-ink"><dt>Total</dt><dd className="tabular-nums">{inr(total)}</dd></div>
          </dl>

          {error && <p role="alert" className="mt-3 rounded-lg bg-chili/10 p-2.5 text-xs font-semibold text-chili">{error}</p>}

          <button type="button" className="btn btn-solid mt-4 h-11 w-full text-base shadow-sm" disabled={busy || !lines.length} onClick={charge}>
            {busy ? 'Processing…' : `Complete sale · ${inr(total)}`}
          </button>
        </div>
      </aside>

      <Modal
        open={custModal}
        title="Create POS customer"
        description={`Phone: ${who}`}
        onClose={() => !custBusy && setCustModal(false)}
      >
        <form onSubmit={createCustomer} className="space-y-4">
          <label className="block">
            <span className="label text-sm">Customer name</span>
            <input
              autoFocus
              required
              minLength={2}
              placeholder="e.g. Rajesh Traders"
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              className="field mt-1"
            />
          </label>
          {custError && <p role="alert" className="rounded-lg bg-chili/10 p-2.5 text-xs font-semibold text-chili">{custError}</p>}
          <div className="flex justify-end gap-2.5">
            <button type="button" className="btn btn-outline" disabled={custBusy} onClick={() => setCustModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-solid" disabled={custBusy || custName.trim().length < 2}>
              {custBusy ? 'Creating…' : 'Create customer'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
