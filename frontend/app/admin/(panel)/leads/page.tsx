'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { AdminPageHeader, EmptyState, StatusBadge } from '@/components/admin/ui';

const STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
const when = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export default function Leads() {
  const [filter, setFilter] = useState({ status: '', type: '', q: '' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const query = new URLSearchParams(filter).toString();

  useEffect(() => {
    let current = true;
    api(`/leads?${query}&page=${page}`).then((d) => current && setData(d)).catch((e) => setError(e.message));
    return () => { current = false; };
  }, [query, page]);

  const set = (k: string, v: string) => { setPage(1); setFilter((f) => ({ ...f, [k]: v })); };
  const unsent = (l: any) => Object.values(l.notifications).some((n: any) => n.status === 'failed');

  return (
    <>
      <AdminPageHeader
        title={<>Enquiries &amp; leads {data && <span className="ml-1 text-base font-semibold text-muted">({data.total})</span>}</>}
        subtitle="Manage bulk ingredient quotes and sample requests."
        actions={<a href={`/api/admin/leads/export.csv?${query}`} className="btn btn-outline">Export CSV</a>}
      />

      <div className="card mb-5 flex flex-wrap items-center gap-3 p-4">
        <input type="search" aria-label="Search leads" placeholder="Name, company, email, product" className="field max-w-72" value={filter.q} onChange={(e) => set('q', e.target.value)} />
        <select aria-label="Status" className="field max-w-44" value={filter.status} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Type" className="field max-w-44" value={filter.type} onChange={(e) => set('type', e.target.value)}>
          <option value="">Bulk and sample</option><option value="bulk">Bulk</option><option value="sample">Sample</option>
        </select>
      </div>

      {error && <p role="alert" className="mb-4 rounded-xl border border-chili/25 bg-chili/5 p-3 text-sm font-medium text-chili">{error}</p>}

      {data && (
        <>
          {data.rows.length === 0 ? (
            <EmptyState title="No enquiries match" description="Try clearing the search or status filter." />
          ) : (
            <div className="overflow-x-auto">
              <table className="sheet">
                <thead><tr><th scope="col">Buyer</th><th scope="col">Products</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Received</th><th scope="col" className="text-right">Actions</th></tr></thead>
                <tbody>
                  {data.rows.map((l: any) => (
                    <tr key={l._id}>
                      <td>
                        <Link href={`/admin/leads/${l._id}`} className="link font-bold">{l.contact.name}</Link>
                        {l.contact.company && <span className="block text-xs text-muted">{l.contact.company}</span>}
                      </td>
                      <td className="text-sm text-ink">{l.items.map((i: any) => i.productName).join(', ') || '—'}</td>
                      <td>
                        <span className="inline-flex rounded-md bg-[#f1f4ed] px-2 py-0.5 text-xs font-bold capitalize text-muted">
                          {l.orderType}
                        </span>
                      </td>
                      <td>
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge value={l.status} />
                          {unsent(l) && <span className="text-[11px] font-bold text-chili">Message failed</span>}
                        </div>
                      </td>
                      <td className="text-xs text-muted whitespace-nowrap">{when(l.createdAt)}</td>
                      <td className="text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <Link href={`/admin/leads/${l._id}`} className="btn btn-outline h-8! min-h-0! px-2.5! text-xs!">
                            View
                          </Link>
                          {l.contact?.phone && (
                            <a
                              href={`https://wa.me/${l.contact.phone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener"
                              className="btn h-8! min-h-0! border-green/30 bg-mint px-2.5! text-xs! text-green-deep hover:bg-leaf"
                            >
                              WhatsApp ↗
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data.pages > 1 && (
            <div className="mt-4 flex items-center gap-3 text-sm">
              <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span className="text-muted">Page {page} of {data.pages}</span>
              <button type="button" className="btn btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}
