'use client';
import Link from 'next/link';
import { Pager, Search, Select, useList, when } from '@/components/admin/list';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const { data, error, filter, set, setPage } = useList('/orders');
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">Orders</h1>
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Number, customer, item" />
        <Select label="All statuses" value={filter.status} onChange={(v) => set('status', v)} options={STATUSES} />
        <Select label="Online and POS" value={filter.channel} onChange={(v) => set('channel', v)} options={[['online', 'Online'], ['pos', 'POS']]} />
        <Select label="Any payment" value={filter.payment} onChange={(v) => set('payment', v)} options={[['paid', 'Paid'], ['unpaid', 'Unpaid']]} />
        <label className="flex items-center gap-2">From<input type="date" className="field" value={filter.from || ''} onChange={(e) => set('from', e.target.value)} /></label>
        <label className="flex items-center gap-2">To<input type="date" className="field" value={filter.to || ''} onChange={(e) => set('to', e.target.value)} /></label>
      </div>
      <p role="alert" className="text-chili">{error}</p>
      {data && (
        <>
          <div className="overflow-x-auto">
            <table className="sheet">
              <thead><tr><th>Order</th><th>Customer</th><th>Channel</th><th>Status</th><th>Payment</th><th>Total</th><th>Date</th></tr></thead>
              <tbody>
                {data.rows.map((o: any) => (
                  <tr key={o._id}>
                    <td><Link href={`/admin/orders/${o._id}`} className="link">{o.number}</Link></td>
                    <td>{o.user ? <Link href={`/admin/users/${o.user}`} className="underline">{o.customer.name}</Link> : o.customer?.name}<br />{o.customer?.phone}</td>
                    <td>{o.channel}</td><td>{o.status}</td><td>{o.paymentMethod} · {o.paymentStatus}</td><td>{inr(o.total)}</td><td>{when(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.rows.length === 0 && <p className="py-4">No orders match.</p>}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
