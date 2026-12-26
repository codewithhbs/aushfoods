'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Select, when } from '@/components/admin/list';
import { AdminPageHeader, ConfirmModal, StatusBadge } from '@/components/admin/ui';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function User() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [d, setD] = useState<any>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    api(`/users/${id}?historyPage=${historyPage}&ordersPage=${ordersPage}&status=${status}`).then(setD).catch((e) => setNote(e.message));
  }, [id, historyPage, ordersPage, status]);
  useEffect(load, [load]);

  if (!d) return <p role="alert" className="text-sm text-muted">{note || 'Loading customer…'}</p>;
  const { user, cart, history, orders } = d;

  async function patch(body: object) {
    setNote('');
    try { await api(`/users/${id}`, 'PATCH', body); setNote('Saved'); load(); } catch (e) { setNote((e as Error).message); }
  }

  async function removeCustomer() {
    setDeleting(true);
    try {
      await api(`/users/${id}`, 'DELETE');
      router.push('/admin/users');
    } catch (e) {
      setNote((e as Error).message);
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <p><Link href="/admin/users" className="link text-sm">← Back to customers</Link></p>

      <AdminPageHeader
        title={<span className="flex flex-wrap items-center gap-3">{user.name || user.phone} <StatusBadge value={user.blocked ? 'Blocked' : 'Active'} /></span>}
        subtitle={`${user.phone}${user.company ? ` · ${user.company}` : ''} · Joined ${when(user.createdAt)}`}
      />

      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 text-base font-bold text-ink">Profile details</h2>
        <form key={user.updatedAt} className="grid max-w-3xl gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); patch(Object.fromEntries(new FormData(e.currentTarget))); }}>
          {(['name', 'phone', 'company', 'email'] as const).map((k) => (
            <label key={k} className="label text-sm capitalize">{k}<input name={k} defaultValue={user[k]} required={k === 'name' || k === 'phone'} className="field mt-1" /></label>
          ))}
          <label className="label text-sm sm:col-span-2">Address<input name="address" defaultValue={user.address} className="field mt-1" /></label>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button className="btn btn-solid">Save changes</button>
            <button type="button" className="btn btn-outline" onClick={() => patch({ blocked: !user.blocked })}>{user.blocked ? 'Unblock account' : 'Block account'}</button>
            <button type="button" className="btn border-chili/30 bg-chili/5 text-chili hover:bg-chili hover:text-white" onClick={() => setConfirmDelete(true)}>
              Delete customer
            </button>
            {note && <span role="status" className="text-sm font-semibold text-green-deep">{note}</span>}
          </div>
        </form>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-[#e3e8de] px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">Current cart</h2>
        </div>
        {cart.items.length === 0 ? <p className="p-5 text-sm text-muted">The cart is currently empty.</p> : (
          <table className="sheet">
            <tbody>
              {cart.items.map((i: any) => (
                <tr key={i.packId}>
                  <td className="font-medium text-ink">{i.name} <span className="text-muted">({i.packLabel})</span></td>
                  <td className="tabular-nums text-muted">{i.qty} × {inr(i.price)}</td>
                  <td className="text-right font-semibold tabular-nums">{inr(i.total)}</td>
                </tr>
              ))}
              <tr className="bg-[#f7faf4]"><th colSpan={2} className="font-extrabold text-ink">Total with tax</th><td className="text-right font-extrabold text-ink tabular-nums">{inr(cart.total)}</td></tr>
            </tbody>
          </table>
        )}
      </section>

      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3e8de] px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">Order history</h2>
          <Select label="All statuses" value={status} onChange={(v) => { setStatus(v); setOrdersPage(1); }} options={STATUSES} />
        </div>
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th>Order</th><th>Date</th><th>Channel</th><th>Status</th><th className="text-right">Total</th></tr></thead>
            <tbody>
              {orders.rows.map((o: any) => (
                <tr key={o._id}>
                  <td><Link href={`/admin/orders/${o._id}`} className="link font-bold">{o.number}</Link></td>
                  <td className="text-xs text-muted whitespace-nowrap">{when(o.createdAt)}</td>
                  <td className="text-xs font-bold uppercase text-muted">{o.channel}</td>
                  <td><StatusBadge value={o.status} /></td>
                  <td className="text-right font-bold tabular-nums">{inr(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 pt-0"><Pager page={orders.page} pages={orders.pages} total={orders.total} onPage={setOrdersPage} /></div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-[#e3e8de] px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">Cart activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th>When</th><th>Action</th><th>Item</th><th>Quantity</th></tr></thead>
            <tbody>
              {history.rows.map((h: any) => (
                <tr key={h._id}>
                  <td className="text-xs text-muted whitespace-nowrap">{when(h.createdAt)}</td>
                  <td className="capitalize text-ink">{h.action}</td>
                  <td className="text-ink">{h.productName} {h.packLabel && <span className="text-muted">({h.packLabel})</span>}</td>
                  <td className="font-semibold tabular-nums">{h.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="p-4 pt-0"><Pager page={history.page} pages={history.pages} total={history.total} onPage={setHistoryPage} /></div>
      </section>

      <ConfirmModal
        open={confirmDelete}
        title={`Delete ${user.name || user.phone}?`}
        message="This will permanently delete the customer account and clear their saved cart. Past order records will be preserved."
        confirmLabel="Delete customer"
        busy={deleting}
        onClose={() => !deleting && setConfirmDelete(false)}
        onConfirm={removeCustomer}
      />
    </div>
  );
}
