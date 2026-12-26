'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/components/admin/api';
import { Pager, Search, Select, useList, when } from '@/components/admin/list';
import { AdminPageHeader, ConfirmModal, EmptyState, StatusBadge } from '@/components/admin/ui';

export default function Users() {
  const { data, error, filter, set, setPage, reload } = useList('/users');
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState('');
  const [target, setTarget] = useState<any>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [delError, setDelError] = useState('');

  async function toggleBlocked(u: any) {
    setBusyId(u._id);
    setDelError('');
    try {
      await api(`/users/${u._id}`, 'PATCH', { blocked: !u.blocked });
      reload();
    } catch (err) {
      setDelError((err as Error).message);
    }
    setBusyId(null);
  }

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

  async function removeCustomer() {
    if (!target) return;
    setDeleting(true);
    setDelError('');
    try {
      await api(`/users/${target._id}`, 'DELETE');
      setTarget(null);
      reload();
    } catch (err) {
      setDelError((err as Error).message);
    }
    setDeleting(false);
  }

  return (
    <>
      <AdminPageHeader
        title={<>Customers {data && <span className="ml-1 text-base font-semibold text-muted">({data.total})</span>}</>}
        subtitle="Manage registered buyers, B2B accounts, and POS customers."
        actions={
          <button type="button" className="btn btn-solid" aria-expanded={adding} onClick={() => setAdding(!adding)}>
            {adding ? 'Close form' : '+ Create customer'}
          </button>
        }
      />

      {adding && (
        <form onSubmit={create} className="card mb-6 grid max-w-3xl gap-4 p-5 sm:grid-cols-2 sm:p-6">
          <div className="sm:col-span-2">
            <h2 className="text-base font-bold text-ink">New customer account</h2>
            <p className="text-xs text-muted">The customer signs in with this mobile number and a one-time code.</p>
          </div>
          <label className="label text-sm">Mobile number<input name="phone" type="tel" required className="field mt-1" /></label>
          <label className="label text-sm">Name<input name="name" required minLength={2} className="field mt-1" /></label>
          <label className="label text-sm">Company<input name="company" className="field mt-1" /></label>
          <label className="label text-sm">Email<input name="email" type="email" className="field mt-1" /></label>
          <label className="label text-sm sm:col-span-2">Address<input name="address" className="field mt-1" /></label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button className="btn btn-solid">Save customer</button>
            {problem && <span role="alert" className="text-sm font-medium text-chili">{problem}</span>}
          </div>
        </form>
      )}

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">
        <Search value={filter.q} onChange={(v) => set('q', v)} placeholder="Name, phone, company" />
        <Select label="All sources" value={filter.source} onChange={(v) => set('source', v)} options={[['self', 'Self-registered'], ['admin', 'Added by admin'], ['pos', 'Added at POS']]} />
        <Select label="Any state" value={filter.blocked} onChange={(v) => set('blocked', v)} options={[['false', 'Active'], ['true', 'Blocked']]} />
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{error}</p>}
      {delError && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{delError}</p>}

      {data && (
        <>
          {data.rows.length === 0 ? (
            <EmptyState title="No customers match" description="Try clearing the filters or create a new customer." />
          ) : (
            <div className="overflow-x-auto">
              <table className="sheet">
                <thead><tr><th>Customer</th><th>Phone</th><th>Company</th><th>Status</th><th>Last sign-in</th><th className="text-right">Actions</th></tr></thead>
                <tbody>
                  {data.rows.map((u: any) => (
                    <tr key={u._id}>
                      <td className="font-semibold text-ink">{u.name || '—'}</td>
                      <td className="tabular-nums text-muted">{u.phone}</td>
                      <td className="text-ink">{u.company || '—'}</td>
                      <td><StatusBadge value={u.blocked ? 'Blocked' : 'Active'} /></td>
                      <td className="text-xs text-muted whitespace-nowrap">{u.lastLoginAt ? when(u.lastLoginAt) : 'Never'}</td>
                      <td className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={busyId === u._id}
                            onClick={() => toggleBlocked(u)}
                            className={`btn h-8! min-h-0! px-2.5! text-xs! ${
                              u.blocked
                                ? 'border-green/30 bg-mint text-green-deep hover:bg-leaf'
                                : 'border-gold/50 bg-gold/15 text-[#8a6500] hover:bg-gold/30'
                            }`}
                          >
                            {busyId === u._id ? '…' : u.blocked ? 'Unblock' : 'Block'}
                          </button>
                          <Link href={`/admin/users/${u._id}`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">Edit</Link>
                          <button
                            type="button"
                            onClick={() => { setDelError(''); setTarget(u); }}
                            className="btn h-8! min-h-0! border-chili/30 bg-chili/5 px-2.5! text-xs! text-chili hover:bg-chili hover:text-white"
                          >
                            Delete
                          </button>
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

      <ConfirmModal
        open={!!target}
        title={`Delete ${target?.name || target?.phone || 'customer'}?`}
        message="This will permanently delete the customer account and clear their saved cart. Past order records will be preserved."
        confirmLabel="Delete customer"
        busy={deleting}
        onClose={() => !deleting && setTarget(null)}
        onConfirm={removeCustomer}
      />
    </>
  );
}
