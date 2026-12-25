'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';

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
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-2xl">Leads {data && <span className="text-muted">({data.total})</span>}</h1>
        <input type="search" aria-label="Search leads" placeholder="Name, company, email, product" className="field max-w-72" value={filter.q} onChange={(e) => set('q', e.target.value)} />
        <select aria-label="Status" className="field max-w-40" value={filter.status} onChange={(e) => set('status', e.target.value)}>
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Type" className="field max-w-40" value={filter.type} onChange={(e) => set('type', e.target.value)}>
          <option value="">Bulk and sample</option><option value="bulk">Bulk</option><option value="sample">Sample</option>
        </select>
        <a href={`/api/admin/leads/export.csv?${query}`} className="btn btn-outline">Export CSV</a>
      </div>
      <p role="alert" className="text-chili">{error}</p>
      {data && (
        <div className="overflow-x-auto">
          <table className="sheet">
            <thead><tr><th scope="col">Buyer</th><th scope="col">Products</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Received</th></tr></thead>
            <tbody>
              {data.rows.map((l: any) => (
                <tr key={l._id}>
                  <td><Link href={`/admin/leads/${l._id}`} className="link">{l.contact.name}</Link><br />{l.contact.company}</td>
                  <td>{l.items.map((i: any) => i.productName).join(', ')}</td>
                  <td className="capitalize">{l.orderType}</td>
                  <td>{l.status}{unsent(l) && <span className="block font-semibold text-chili">Message failed</span>}</td>
                  <td className="whitespace-nowrap">{when(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.rows.length === 0 && <p className="py-4">No leads match.</p>}
          {data.pages > 1 && (
            <div className="mt-4 flex items-center gap-3">
              <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button type="button" className="btn btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          )}
        </div>
      )}
    </>
  );
}
