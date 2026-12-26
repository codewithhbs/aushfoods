'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';
import { when } from '@/components/admin/list';
import { AdminPageHeader, StatusBadge } from '@/components/admin/ui';
import { inr } from '@/lib/types';

const short = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

function Panel({
  title,
  subtitle,
  href,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`card min-w-0 p-5 sm:p-6 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-ink">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </div>
        {href && <Link href={href} className="link shrink-0 text-xs">View all →</Link>}
      </div>
      {children}
    </section>
  );
}

export default function Dashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/dashboard').then(setD).catch((e) => setError(e.message)); }, []);

  if (!d) {
    return error
      ? <p role="alert" className="rounded-xl border border-chili/25 bg-chili/5 p-4 text-sm font-medium text-chili">{error}</p>
      : <div className="space-y-5"><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="card h-32 animate-pulse bg-white/70 p-5" />)}</div><div className="card h-72 animate-pulse bg-white/70" /></div>;
  }

  const max = Math.max(1, ...d.days.map((x: any) => x.total));
  const twoWeekTotal = d.days.reduce((s: number, x: any) => s + (x.total || 0), 0);
  const twoWeekOrders = d.days.reduce((s: number, x: any) => s + (x.orders || 0), 0);
  const dailyAvg = Math.round(twoWeekTotal / Math.max(1, d.days.length));
  const totalOrdersCount = Math.max(1, d.byStatus.reduce((s: number, x: any) => s + (x.count || 0), 0));
  const todayLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const cards = [
    { label: 'Sales today', value: inr(d.today), note: `${d.todayOrders} paid or delivered`, icon: 'cart', href: '/admin/orders', tone: 'bg-mint text-green-deep', bar: 'bg-green' },
    { label: 'Sales this month', value: inr(d.month), note: 'Paid or delivered', icon: 'globe', href: '/admin/orders', tone: 'bg-gold/20 text-[#8a6500]', bar: 'bg-gold' },
    { label: 'Open orders', value: d.pending, note: 'Placed, confirmed or packed', icon: 'truck', href: '/admin/orders', tone: 'bg-[#e8f2fc] text-[#12528f]', bar: 'bg-[#12528f]' },
    { label: 'New enquiries', value: d.newLeads, note: 'Waiting for a reply', icon: 'mail', href: '/admin/leads', tone: 'bg-chili/10 text-chili', bar: 'bg-chili' },
    { label: 'Customers', value: d.customers, note: 'Registered accounts', icon: 'user', href: '/admin/users', tone: 'bg-[#eef0fc] text-[#3540a8]', bar: 'bg-[#3540a8]' },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Business overview"
        subtitle={todayLabel}
        actions={
          <>
            <Link href="/admin/pos" className="btn btn-outline"><Icon name="cart" size={16} /> POS Billing</Link>
            <Link href="/admin/orders" className="btn btn-outline"><Icon name="truck" size={16} /> Orders</Link>
            <Link href="/admin/products/new" className="btn btn-solid">+ Add product</Link>
          </>
        }
      />

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="card group relative block h-full overflow-hidden p-5 transition-all">
              <span className={`absolute inset-x-0 top-0 h-1 ${c.bar}`} aria-hidden="true" />
              <div className="flex items-center justify-between">
                <span className={`flex size-10 items-center justify-center rounded-xl ${c.tone}`}>
                  <Icon name={c.icon} size={20} />
                </span>
                <span className="rounded-md bg-tint px-2 py-0.5 text-[11px] font-bold text-muted opacity-0 transition-opacity group-hover:opacity-100">
                  Open →
                </span>
              </div>
              <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted">{c.label}</p>
              <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink tabular-nums break-words">{c.value}</p>
              <p className="mt-1 text-xs text-muted">{c.note}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel
          title="Revenue trend (14 days)"
          subtitle={`${twoWeekOrders} orders · Total ${inr(twoWeekTotal)} · Avg ${inr(dailyAvg)}/day`}
          className="xl:col-span-2"
        >
          <div className="relative rounded-xl border border-[#edf1e9] bg-[#fafcf8] p-4">
            <div className="pointer-events-none absolute inset-x-4 top-4 bottom-8 flex flex-col justify-between text-[10px] font-semibold text-muted/70">
              <div className="flex items-center gap-2 border-b border-dashed border-[#dfe6d8] pb-0.5"><span>{inr(max)}</span></div>
              <div className="flex items-center gap-2 border-b border-dashed border-[#dfe6d8] pb-0.5"><span>{inr(Math.round(max / 2))}</span></div>
              <div className="flex items-center gap-2 border-b border-[#dfe6d8] pb-0.5"><span>₹0</span></div>
            </div>

            <div className="relative z-10 flex h-56 items-end gap-2 pl-12 pt-4" role="img" aria-label={`Daily sales for 14 days, highest ${inr(max)}`}>
              {d.days.map((x: any) => (
                <div key={x.date} className="group relative flex h-full flex-1 flex-col justify-end" title={`${short(x.date)}: ${inr(x.total)} (${x.orders || 0} orders)`}>
                  <div className="pointer-events-none absolute -top-9 left-1/2 z-20 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1 text-[10px] font-bold whitespace-nowrap text-white shadow-lg group-hover:block">
                    <span>{short(x.date)}</span> · <span className="text-gold">{inr(x.total)}</span>
                    {typeof x.orders === 'number' && <span className="text-white/75"> ({x.orders})</span>}
                  </div>
                  <div
                    className="rounded-t-md bg-gradient-to-t from-green to-[#2eb336] transition-all group-hover:from-green-deep group-hover:to-green"
                    style={{ height: `${Math.max(3, (x.total / max) * 100)}%` }}
                  />
                </div>
              ))}
            </div>

            <div className="mt-2.5 flex justify-between pl-12 text-xs font-medium text-muted">
              <span>{short(d.days[0].date)}</span>
              <span>{short(d.days[Math.floor(d.days.length / 2)].date)}</span>
              <span>{short(d.days[13].date)}</span>
            </div>
          </div>
        </Panel>

        <Panel title="Order pipeline" subtitle={`${totalOrdersCount} total orders`} href="/admin/orders">
          <ul className="space-y-3 text-sm">
            {d.byStatus.map((s: any) => {
              const pct = Math.round((s.count / totalOrdersCount) * 100);
              return (
                <li key={s.status} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <StatusBadge value={s.status} />
                    <span className="text-xs font-bold text-ink tabular-nums">{s.count} <span className="font-normal text-muted">({pct}%)</span></span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#edf1e9]">
                    <div className="h-full rounded-full bg-green transition-all" style={{ width: `${Math.max(3, pct)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Recent orders" subtitle="Latest online and POS transactions" href="/admin/orders" className="xl:col-span-2">
          {d.recentOrders.length === 0 ? (
            <p className="rounded-xl bg-tint p-4 text-sm text-muted">No orders yet.</p>
          ) : (
            <div className="-mx-5 -mb-5 overflow-x-auto sm:-mx-6 sm:-mb-6">
              <table className="sheet">
                <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Total</th><th>Date</th></tr></thead>
                <tbody>
                  {d.recentOrders.map((o: any) => (
                    <tr key={o._id}>
                      <td><Link href={`/admin/orders/${o._id}`} className="link font-bold">{o.number}</Link></td>
                      <td className="font-medium text-ink">{o.customer?.name || 'Walk-in'}</td>
                      <td><StatusBadge value={o.status} /></td>
                      <td className="font-bold tabular-nums">{inr(o.total)}</td>
                      <td className="text-xs text-muted whitespace-nowrap">{when(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Low stock alerts" subtitle="Packs with 5 or fewer units left" href="/admin/products">
          {d.lowStock.length === 0 ? (
            <p className="rounded-xl bg-mint/60 p-4 text-sm font-medium text-green-deep">All tracked pack sizes are well stocked.</p>
          ) : (
            <ul className="divide-y divide-[#eef2ea] text-sm">
              {d.lowStock.map((p: any) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <Link href={`/admin/products/${p.productId}`} className="min-w-0 hover:text-green">
                    <span className="block truncate font-semibold text-ink">{p.name}</span>
                    <span className="block text-xs text-muted">{p.label}</span>
                  </Link>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-extrabold tabular-nums ${p.stock === 0 ? 'bg-chili/10 text-chili' : 'bg-gold/20 text-[#8a6500]'}`}>
                    {p.stock === 0 ? 'Out of stock' : `${p.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Recent B2B enquiries" subtitle="Bulk & sample requests from the storefront" href="/admin/leads" className="xl:col-span-3">
          {d.recentLeads.length === 0 ? (
            <p className="rounded-xl bg-tint p-4 text-sm text-muted">No enquiries yet.</p>
          ) : (
            <div className="-mx-5 -mb-5 overflow-x-auto sm:-mx-6 sm:-mb-6">
              <table className="sheet">
                <thead><tr><th>Buyer</th><th>Company</th><th>Type</th><th>Status</th><th>Received</th></tr></thead>
                <tbody>
                  {d.recentLeads.map((l: any) => (
                    <tr key={l._id}>
                      <td><Link href={`/admin/leads/${l._id}`} className="link font-bold">{l.contact.name}</Link></td>
                      <td className="text-ink">{l.contact.company || '—'}</td>
                      <td>
                        <span className="inline-flex rounded-md bg-[#f1f4ed] px-2 py-0.5 text-xs font-bold capitalize text-muted">
                          {l.orderType}
                        </span>
                      </td>
                      <td><StatusBadge value={l.status} /></td>
                      <td className="text-xs text-muted whitespace-nowrap">{when(l.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
