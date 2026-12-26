'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { when } from '@/components/admin/list';
import { AdminPageHeader, ConfirmModal, StatusBadge } from '@/components/admin/ui';
import { inr } from '@/lib/types';

const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Order() {
  const { id } = useParams<{ id: string }>();
  const [o, setO] = useState<any>(null);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api(`/orders/${id}`).then(setO).catch((e) => setError(e.message)); }, [id]);
  if (!o) return <p role="alert" className="text-sm text-muted">{error || 'Loading order…'}</p>;

  async function patch(body: { status?: string; paymentStatus?: string }) {
    setError('');
    setBusy(true);
    try {
      setO(await api(`/orders/${id}`, 'PATCH', body));
      setCancelOpen(false);
    } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  return (
    <div className="w-full space-y-6">
      <p className="print:hidden"><Link href="/admin/orders" className="link text-sm">← Back to orders</Link></p>

      <AdminPageHeader
        title={<span className="flex flex-wrap items-center gap-3">Order {o.number} <StatusBadge value={o.status} /> <StatusBadge value={o.paymentStatus} /></span>}
        subtitle={`Placed ${when(o.createdAt)} · Channel: ${o.channel.toUpperCase()} · Payment: ${o.paymentMethod.toUpperCase()}`}
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <button type="button" className="btn btn-outline" onClick={() => window.print()}>Print</button>
            <a href={`/api/admin/orders/${id}/invoice`} className="btn btn-solid">Invoice PDF</a>
          </div>
        }
      />

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Customer</h2>
          <p className="mt-2 text-base font-bold text-ink">
            {o.user ? <Link href={`/admin/users/${o.user}`} className="link">{o.customer.name}</Link> : o.customer?.name || 'Walk-in customer'}
          </p>
          {o.customer?.phone && <p className="mt-0.5 text-sm text-muted">{o.customer.phone}</p>}
          {o.customer?.company && <p className="mt-0.5 text-sm text-ink">{o.customer.company}</p>}
        </section>

        <section className="card p-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-muted">Delivery &amp; payment</h2>
          {o.address ? (
            <p className="mt-2 text-sm text-ink">{o.address}{o.state && `, ${o.state}`}</p>
          ) : (
            <p className="mt-2 text-sm text-muted">Counter / no shipping address recorded.</p>
          )}
          {o.razorpayPaymentId && <p className="mt-2 text-xs text-muted">Razorpay ID: <code className="font-mono text-ink">{o.razorpayPaymentId}</code> (refunds via Razorpay dashboard)</p>}
          {o.note && <p className="mt-2 rounded-lg bg-tint p-2.5 text-xs text-ink"><strong>Note:</strong> {o.note}</p>}
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="border-b border-[#e3e8de] px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">Line items</h2>
        </div>
        <table className="sheet">
          <thead><tr><th>Product</th><th>Qty &amp; rate</th><th className="text-right">Amount</th></tr></thead>
          <tbody>
            {o.items.map((i: any) => (
              <tr key={i.pack}>
                <td className="font-medium text-ink">{i.name} <span className="text-muted">({i.packLabel})</span></td>
                <td className="tabular-nums text-muted">{i.qty} × {inr(i.price)}</td>
                <td className="text-right font-semibold tabular-nums">{inr(i.total)}</td>
              </tr>
            ))}
            <tr><td colSpan={2} className="text-muted">Subtotal</td><td className="text-right tabular-nums">{inr(o.subtotal)}</td></tr>
            {o.discount > 0 && <tr><td colSpan={2} className="text-green-deep">Discount</td><td className="text-right font-semibold text-green-deep tabular-nums">−{inr(o.discount)}</td></tr>}
            <tr><td colSpan={2} className="text-muted">Tax (GST)</td><td className="text-right tabular-nums">{inr(o.tax)}</td></tr>
            <tr className="bg-[#f7faf4]"><th colSpan={2} className="text-base font-extrabold text-ink">Total</th><td className="text-right text-base font-extrabold text-ink tabular-nums">{inr(o.total)}</td></tr>
          </tbody>
        </table>
      </section>

      <section className="card flex flex-wrap items-center gap-4 p-5 print:hidden">
        <label className="flex items-center gap-2 text-sm font-semibold text-ink">Order status
          <select
            className="field"
            value={o.status}
            disabled={o.status === 'Cancelled'}
            onChange={(e) => {
              if (e.target.value === 'Cancelled') setCancelOpen(true);
              else patch({ status: e.target.value });
            }}
          >
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-outline" onClick={() => patch({ paymentStatus: o.paymentStatus === 'paid' ? 'unpaid' : 'paid' })}>
          Mark as {o.paymentStatus === 'paid' ? 'unpaid' : 'paid'}
        </button>
        {error && <span role="alert" className="text-sm font-semibold text-chili">{error}</span>}
      </section>

      <section className="card p-5 print:hidden">
        <h2 className="mb-3 text-base font-bold text-ink">Activity timeline</h2>
        <ul className="space-y-2 border-l-2 border-leaf pl-4 text-sm text-muted">
          {o.history.map((h: any) => (
            <li key={h.at}>
              <span className="font-semibold text-ink">{h.status}</span> · by {h.by} <span className="text-xs">({when(h.at)})</span>
            </li>
          ))}
        </ul>
      </section>

      <ConfirmModal
        open={cancelOpen}
        title={`Cancel order ${o.number}?`}
        message="This will cancel the order and return all item stock. Cancelled orders cannot be reopened."
        confirmLabel="Cancel order"
        busy={busy}
        onClose={() => !busy && setCancelOpen(false)}
        onConfirm={() => patch({ status: 'Cancelled' })}
      />
    </div>
  );
}
