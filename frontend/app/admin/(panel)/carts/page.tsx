'use client';
import Link from 'next/link';
import { Pager, Search, useList, when } from '@/components/admin/list';
import { AdminPageHeader, EmptyState } from '@/components/admin/ui';
import { inr } from '@/lib/types';

export default function Carts() {
  const { data, error, filter, set, setPage } = useList('/carts');
  return (
    <>
      <AdminPageHeader
        title={<>Active carts {data && <span className="ml-1 text-base font-semibold text-muted">({data.total})</span>}</>}
        subtitle="Customers who currently have items waiting in their storefront cart."
        actions={<Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Customer name or phone" />}
      />

      {error && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{error}</p>}

      {data && (
        <>
          {data.rows.length === 0 ? (
            <EmptyState title="No active carts" description="Customer carts with items will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="sheet">
                <thead><tr><th>Customer</th><th>Items in cart</th><th>Cart value</th><th>Last updated</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {data.rows.map((c: any) => (
                    <tr key={c._id}>
                      <td>
                        <span className="font-semibold text-ink">
                          {c.user ? <Link href={`/admin/users/${c.user._id}`} className="link font-bold">{c.user.name || c.user.phone}</Link> : 'Deleted user'}
                        </span>
                        {c.user?.phone && <span className="block text-xs text-muted">{c.user.phone}</span>}
                      </td>
                      <td className="space-y-0.5 text-sm text-ink">{c.items.map((i: string) => <div key={i}>{i}</div>)}</td>
                      <td className="font-bold text-ink tabular-nums">{inr(c.total)}</td>
                      <td className="text-xs text-muted whitespace-nowrap">{when(c.updatedAt)}</td>
                      <td className="text-right">
                        {c.user && (
                          <Link href={`/admin/users/${c.user._id}`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">
                            View customer
                          </Link>
                        )}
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
