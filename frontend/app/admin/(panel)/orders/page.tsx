'use client';
import Link from 'next/link';
import { useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, Select, useList, when } from '@/components/admin/list';
import { AdminPageHeader, EmptyState, StatusBadge } from '@/components/admin/ui';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const { data, error, filter, set, setPage, reload } = useList('/orders');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState('');

  async function togglePayment(o: any) {
    setBusyId(o._id);
    setActionError('');
    try {
      await api(`/orders/${o._id}`, 'PATCH', { paymentStatus: o.paymentStatus === 'paid' ? 'unpaid' : 'paid' });
      reload();
    } catch (e) {
      setActionError((e as Error).message);
    }
    setBusyId(null);
  }
  return (
    <>
      <AdminPageHeader
        title={<>Orders {data && <span className="ml-1 text-base font-semibold text-muted">({data.total})</span>}</>}
        subtitle="Track online storefront orders and in-store POS bills."
        actions={<Link href="/admin/pos" className="btn btn-solid">+ New POS bill</Link>}
      />

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Order #, customer, item" />
        <Select label="All statuses" value={filter.status} onChange={(v) => set('status', v)} options={STATUSES} />
        <Select label="All channels" value={filter.channel} onChange={(v) => set('channel', v)} options={[['online', 'Online'], ['pos', 'POS']]} />
        <Select label="Any payment" value={filter.payment} onChange={(v) => set('payment', v)} options={[['paid', 'Paid'], ['unpaid', 'Unpaid']]} />
        <label className="flex items-center gap-2 text-xs font-semibold text-muted">From<input type="date" className="field" value={filter.from || ''} onChange={(e) => set('from', e.target.value)} /></label>
        <label className="flex items-center gap-2 text-xs font-semibold text-muted">To<input type="date" className="field" value={filter.to || ''} onChange={(e) => set('to', e.target.value)} /></label>
      </div>

      {(error || actionError) && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{error || actionError}</p>}

      {data && (
        <>
          {data.rows.length === 0 ? (
            <EmptyState title="No orders match your filters" description="Try clearing the date range or status filter." />
          ) : (
            <div className="overflow-x-auto">
              <table className="sheet">
                <thead><tr><th>Order</th><th>Customer</th><th>Channel</th><th>Status</th><th>Payment</th><th>Total</th><th>Date</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {data.rows.map((o: any) => (
                    <tr key={o._id}>
                      <td><Link href={`/admin/orders/${o._id}`} className="link font-bold">{o.number}</Link></td>
                      <td>
                        <span className="font-semibold text-ink">
                          {o.user ? <Link href={`/admin/users/${o.user}`} className="hover:text-green hover:underline">{o.customer.name}</Link> : o.customer?.name || 'Walk-in'}
                        </span>
                        {o.customer?.phone && <span className="block text-xs text-muted">{o.customer.phone}</span>}
                      </td>
                      <td>
                        <span className="inline-flex rounded-md bg-[#f1f4ed] px-2 py-0.5 text-xs font-bold uppercase text-muted">
                          {o.channel}
                        </span>
                      </td>
                      <td><StatusBadge value={o.status} /></td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold uppercase text-muted">{o.paymentMethod}</span>
                          <StatusBadge value={o.paymentStatus} />
                        </div>
                      </td>
                      <td className="font-bold text-ink tabular-nums">{inr(o.total)}</td>
                      <td className="text-xs text-muted whitespace-nowrap">{when(o.createdAt)}</td>
                      <td className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === o._id}
                            onClick={() => togglePayment(o)}
                            className={`btn h-8! min-h-0! px-2.5! text-xs! ${
                              o.paymentStatus === 'paid'
                                ? 'border-gold/50 bg-gold/15 text-[#8a6500] hover:bg-gold/30'
                                : 'border-green/30 bg-mint text-green-deep hover:bg-leaf'
                            }`}
                          >
                            {busyId === o._id ? '…' : o.paymentStatus === 'paid' ? 'Mark unpaid' : 'Mark paid'}
                          </button>
                          <Link href={`/admin/orders/${o._id}`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">
                            View
                          </Link>
                          <a href={`/api/admin/orders/${o._id}/invoice`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">
                            PDF
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
