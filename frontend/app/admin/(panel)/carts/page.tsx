'use client';
import Link from 'next/link';
import { Pager, Search, useList, when } from '@/components/admin/list';
import { inr } from '@/lib/types';

export default function Carts() {
  const { data, error, filter, set, setPage } = useList('/carts');
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">Carts</h1>
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Customer name or phone" />
      </div>
      <p role="alert" className="text-chili">{error}</p>
      {data && (
        <>
          <div className="overflow-x-auto">
            <table className="sheet">
              <thead><tr><th>Customer</th><th>Items</th><th>Total</th><th>Updated</th></tr></thead>
              <tbody>
                {data.rows.map((c: any) => (
                  <tr key={c._id}>
                    <td>{c.user ? <Link href={`/admin/users/${c.user._id}`} className="link">{c.user.name || c.user.phone}</Link> : 'Deleted user'}<br />{c.user?.phone}</td>
                    <td>{c.items.map((i: string) => <div key={i}>{i}</div>)}</td>
                    <td>{inr(c.total)}</td><td>{when(c.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.rows.length === 0 && <p className="py-4">No carts with items.</p>}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
