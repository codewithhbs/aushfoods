'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';
import { when } from '@/components/admin/list';
import { inr } from '@/lib/types';

const short = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function Panel({ title, href, children, className = '' }: { title: string; href?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`card min-w-0 p-5 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-sans text-base font-bold">{title}</h2>
        {href && <Link href={href} className="link text-sm">View all</Link>}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard').then(setD).catch((e) => setError(e.message)); }, []);
  if (!d) return <p role="alert">{error || 'Loading…'}</p>;

  const max = Math.max(1, ...d.days.map((x: any) => x.total));
  const cards = [
    ['Sales today', inr(d.today), `${d.todayOrders} paid or delivered`, 'cart', '/admin/orders'],
    ['Sales this month', inr(d.month), 'Paid or delivered', 'globe', '/admin/orders'],
    ['Open orders', d.pending, 'Placed, confirmed or packed', 'truck', '/admin/orders'],
    ['New enquiries', d.newLeads, 'Waiting for a reply', 'mail', '/admin/leads'],
    ['Customers', d.customers, 'Registered accounts', 'user', '/admin/users'],
  ];

  return (
    <div className="space-y-5">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value, note, icon, href]) => (
          <li key={label}>
            <Link href={href as string} className="card block h-full p-4">
              <span className="flex size-10 items-center justify-center rounded-lg bg-mint text-green"><Icon name={icon as string} size={20} /></span>
              <p className="mt-3 text-sm text-muted">{label}</p>
              <p className="text-2xl font-extrabold tabular-nums break-words">{value}</p>
              <p className="text-xs text-muted">{note}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Sales, last 14 days" className="xl:col-span-2">
          <div className="flex h-56 items-end gap-1.5" role="img" aria-label={`Daily sales for 14 days, highest ${inr(max)}`}>
            {d.days.map((x: any) => (
              <div key={x.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${short(x.date)}: ${inr(x.total)}`}>
                <div className="rounded-t-md bg-green/80 group-hover:bg-green-deep" style={{ height: `${Math.max(1.5, (x.total / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs text-muted"><span>{short(d.days[0].date)}</span><span>{short(d.days[13].date)}</span></div>
        </Panel>
        <Panel title="Orders by status">
          <ul className="space-y-2 text-sm">
            {d.byStatus.map((s: any) => <li key={s.status} className="flex justify-between rounded-lg bg-tint px-3 py-2"><span>{s.status}</span><b className="tabular-nums">{s.count}</b></li>)}
          </ul>
        </Panel>

        <Panel title="Recent orders" href="/admin/orders" className="xl:col-span-2">
          {d.recentOrders.length === 0 ? <p className="text-sm text-muted">No orders yet.</p> : (
            <table className="sheet">
              <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
              <tbody>
                {d.recentOrders.map((o: any) => (
                  <tr key={o._id}>
                    <td><Link href={`/admin/orders/${o._id}`} className="link">{o.number}</Link></td>
                    <td>{o.customer?.name || 'Walk-in'}</td><td><span className="badge">{o.status}</span></td><td>{inr(o.total)}</td><td>{when(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
        <Panel title="Low stock (5 or less)" href="/admin/packs">
          {d.lowStock.length === 0 ? <p className="text-sm text-muted">Nothing is running low.</p> : (
            <ul className="divide-y divide-line text-sm">
              {d.lowStock.map((p: any) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2">
                  <Link href={`/admin/products/${p.productId}`} className="min-w-0 hover:underline">{p.name}<span className="block text-muted">{p.label}</span></Link>
                  <b className={p.stock === 0 ? 'text-chili' : ''}>{p.stock}</b>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent enquiries" href="/admin/leads" className="xl:col-span-3">
          {d.recentLeads.length === 0 ? <p className="text-sm text-muted">No enquiries yet.</p> : (
            <table className="sheet">
              <thead><tr><th>Name</th><th>Company</th><th>Type</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {d.recentLeads.map((l: any) => (
                  <tr key={l._id}>
                    <td><Link href={`/admin/leads/${l._id}`} className="link">{l.contact.name}</Link></td>
                    <td>{l.contact.company}</td><td>{l.orderType}</td><td><span className="badge">{l.status}</span></td><td>{when(l.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>
    </div>
  );
}
