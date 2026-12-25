'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, Select, useList, when } from '@/components/admin/list';

export default function Users() {
  const { data, error, filter, set, setPage } = useList('/users');
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState('');

  async function create(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProblem('');
    try {
      const u = await api('/users', 'POST', Object.fromEntries(new FormData(e.currentTarget)));
      router.push(`/admin/users/${u._id}`);
    } catch (err) {
      const x = err as Error & { fields?: Record<string, string> };
      setProblem(x.fields ? Object.values(x.fields).join('. ') : x.message);
    }
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">Users</h1>
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Name, phone, company" />
        <Select label="All sources" value={filter.source} onChange={(v) => set('source', v)} options={[['self', 'Self-registered'], ['admin', 'Added by admin'], ['pos', 'Added at POS']]} />
        <Select label="Any state" value={filter.blocked} onChange={(v) => set('blocked', v)} options={[['false', 'Active'], ['true', 'Blocked']]} />
        <button type="button" className="btn btn-solid" aria-expanded={adding} onClick={() => setAdding(!adding)}>Create user</button>
      </div>
      {adding && (
        <form onSubmit={create} className="mb-6 grid max-w-3xl gap-3 border border-line bg-tint p-4 sm:grid-cols-2">
          <label className="label">Mobile number<input name="phone" type="tel" required className="field mt-1" /></label>
          <label className="label">Name<input name="name" required minLength={2} className="field mt-1" /></label>
          <label className="label">Company<input name="company" className="field mt-1" /></label>
          <label className="label">Email<input name="email" type="email" className="field mt-1" /></label>
          <label className="label sm:col-span-2">Address<input name="address" className="field mt-1" /></label>
          <div className="flex items-center gap-3 sm:col-span-2"><button className="btn btn-solid">Save user</button><span role="alert" className="text-chili">{problem}</span></div>
          <p className="text-sm text-muted sm:col-span-2">The customer signs in with this number and a one-time code.</p>
        </form>
      )}
      <p role="alert" className="text-chili">{error}</p>
      {data && (
        <>
          <div className="overflow-x-auto">
            <table className="sheet">
              <thead><tr><th>Name</th><th>Phone</th><th>Company</th><th>Last sign-in</th><th>Cart and history</th></tr></thead>
              <tbody>
                {data.rows.map((u: any) => (
                  <tr key={u._id}>
                    <td>{u.name || '—'}{u.blocked && <span className="block font-semibold text-chili">Blocked</span>}</td>
                    <td>{u.phone}</td><td>{u.company}</td>
                    <td>{u.lastLoginAt ? when(u.lastLoginAt) : 'Never'}</td>
                    <td><Link href={`/admin/users/${u._id}`} className="btn btn-outline">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {data.rows.length === 0 && <p className="py-4">No users match.</p>}
          <Pager page={data.page} pages={data.pages} total={data.total} onPage={setPage} />
        </>
      )}
    </>
  );
}
