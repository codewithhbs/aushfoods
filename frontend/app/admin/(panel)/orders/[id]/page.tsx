'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { when } from '@/components/admin/list';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Order() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/orders/${id}`).then(setO).catch((e) => setError(e.message)); }, [id]);
  if (!o) return <p role="alert">{error || 'Loading…'}</p>;

  async function patch(body: { status?: string; paymentStatus?: string }) {
    if (body.status === 'Cancelled' && !window.confirm('Cancel this order and return the stock? It cannot be reopened.')) return;
    setError('');
    try { setO(await api(`/orders/${id}`, 'PATCH', body)); } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="max-w-3xl">
      <p className="print:hidden"><Link href="/admin/orders" className="underline">Back to orders</Link></p>
      <h1 className="mt-3 text-2xl">Order {o.number}</h1>
      <p className="text-muted">{when(o.createdAt)} · {o.channel} · {o.paymentMethod}, {o.paymentStatus}</p>
      <p className="mt-2">{o.user ? <Link href={`/admin/users/${o.user}`} className="link">{o.customer.name}</Link> : o.customer?.name} {o.customer?.phone} {o.customer?.company}</p>
      {o.address && <p>{o.address}{o.state && `, ${o.state}`}</p>}
      {o.razorpayPaymentId && <p className="text-sm text-muted">Razorpay payment {o.razorpayPaymentId}. Refunds are made in the Razorpay dashboard.</p>}
      {o.note && <p className="text-muted">Note: {o.note}</p>}

      <table className="sheet mt-4"><tbody>
        {o.items.map((i: any) => <tr key={i.pack}><td>{i.name} ({i.packLabel})</td><td>{i.qty} × {inr(i.price)}</td><td className="text-right">{inr(i.total)}</td></tr>)}
        <tr><td colSpan={2}>Subtotal</td><td className="text-right">{inr(o.subtotal)}</td></tr>
        {o.discount > 0 && <tr><td colSpan={2}>Discount</td><td className="text-right">−{inr(o.discount)}</td></tr>}
        <tr><td colSpan={2}>Tax</td><td className="text-right">{inr(o.tax)}</td></tr>
        <tr><th colSpan={2}>Total</th><td className="text-right font-semibold">{inr(o.total)}</td></tr>
      </tbody></table>

      <div className="mt-4 flex flex-wrap items-center gap-3 print:hidden">
        <label className="flex items-center gap-2">Status
          <select className="field" value={o.status} disabled={o.status === 'Cancelled'} onChange={(e) => patch({ status: e.target.value })}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-outline" onClick={() => patch({ paymentStatus: o.paymentStatus === 'paid' ? 'unpaid' : 'paid' })}>Mark {o.paymentStatus === 'paid' ? 'unpaid' : 'paid'}</button>
        <button type="button" className="btn btn-solid" onClick={() => window.print()}>Print</button>
        <a href={`/api/admin/orders/${id}/invoice`} className="btn btn-outline">Invoice PDF</a>
        <span role="alert" className="text-chili">{error}</span>
      </div>
      <ul className="mt-6 text-sm text-muted print:hidden">
        {o.history.map((h: any) => <li key={h.at}>{when(h.at)}: {h.status} by {h.by}</li>)}
      </ul>
    </div>
  );
}
