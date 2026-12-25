'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Select, when } from '@/components/admin/list';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function User() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<any>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');

  const load = useCallback(() => {
    api(`/users/${id}?historyPage=${historyPage}&ordersPage=${ordersPage}&status=${status}`).then(setD).catch((e) => setNote(e.message));
  }, [id, historyPage, ordersPage, status]);
  useEffect(load, [load]);

  if (!d) return <p role="alert">{note || 'Loading…'}</p>;
  const { user, cart, history, orders } = d;

  async function patch(body: object) {
    setNote('');
    try { await api(`/users/${id}`, 'PATCH', body); setNote('Saved'); load(); } catch (e) { setNote((e as Error).message); }
  }

  return (
    <div className="space-y-10">
      <div>
        <p><Link href="/admin/users" className="underline">Back to users</Link></p>
        <h1 className="mt-3 text-2xl">{user.name || user.phone}</h1>
        <p className="text-muted">{user.phone}{user.company && ` · ${user.company}`} · joined {when(user.createdAt)}</p>
        <form key={user.updatedAt} className="mt-4 grid max-w-3xl gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); patch(Object.fromEntries(new FormData(e.currentTarget))); }}>
          {(['name', 'phone', 'company', 'email'] as const).map((k) => (
            <label key={k} className="label capitalize">{k}<input name={k} defaultValue={user[k]} required={k === 'name' || k === 'phone'} className="field mt-1" /></label>
          ))}
          <label className="label sm:col-span-2">Address<input name="address" defaultValue={user.address} className="field mt-1" /></label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button className="btn btn-solid">Save</button>
            <button type="button" className="btn btn-outline" onClick={() => patch({ blocked: !user.blocked })}>{user.blocked ? 'Unblock' : 'Block'}</button>
            <span role="status">{note}</span>
          </div>
        </form>
      </div>

      <section>
        <h2 className="mb-3 text-xl">Current cart</h2>
        {cart.items.length === 0 ? <p>The cart is empty.</p> : (
          <table className="sheet">
            <tbody>
              {cart.items.map((i: any) => <tr key={i.packId}><td>{i.name} ({i.packLabel})</td><td>{i.qty} × {inr(i.price)}</td><td className="text-right">{inr(i.total)}</td></tr>)}
              <tr><th colSpan={2}>Total with tax</th><td className="text-right font-semibold">{inr(cart.total)}</td></tr>
            </tbody>
          </table>
        )}
      </section>

      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl">Order history</h2>
          <Select label="All statuses" value={status} onChange={(v) => { setStatus(v); setOrdersPage(1); }} options={STATUSES} />
        </div>
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th>Order</th><th>Date</th><th>Channel</th><th>Status</th><th>Total</th></tr></thead>
            <tbody>
              {orders.rows.map((o: any) => (
                <tr key={o._id}><td><Link href={`/admin/orders/${o._id}`} className="link">{o.number}</Link></td><td>{when(o.createdAt)}</td><td>{o.channel}</td><td>{o.status}</td><td>{inr(o.total)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager page={orders.page} pages={orders.pages} total={orders.total} onPage={setOrdersPage} />
      </section>

      <section>
        <h2 className="mb-3 text-xl">Cart history</h2>
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th>When</th><th>Action</th><th>Item</th><th>Quantity</th></tr></thead>
            <tbody>
              {history.rows.map((h: any) => <tr key={h._id}><td>{when(h.createdAt)}</td><td className="capitalize">{h.action}</td><td>{h.productName} {h.packLabel && `(${h.packLabel})`}</td><td>{h.qty}</td></tr>)}
            </tbody>
          </table>
        </div>
        <Pager page={history.page} pages={history.pages} total={history.total} onPage={setHistoryPage} />
      </section>
    </div>
  );
}
