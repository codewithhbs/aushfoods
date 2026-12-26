'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { AdminPageHeader, StatusBadge } from '@/components/admin/ui';

const STATUSES = ['New', 'Contacted', 'Quoted', 'Won', 'Lost'];
const CHANNELS = { whatsappLead: 'WhatsApp: lead details', whatsappFactory: 'WhatsApp: factory message', adminEmail: 'Email to export desk', buyerEmail: 'Acknowledgement to buyer' };

export default function Lead() {
  const { id } = useParams<{ id: string }>();
  const [lead, setLead] = useState<any>(null);
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { api(`/leads/${id}`).then((l) => { setLead(l); setNotes(l.notes); }).catch((e) => setMessage(e.message)); }, [id]);

  const run = async (fn: () => Promise<any>, done: string) => {
    setMessage('Working…');
    try { const r = await fn(); if (r) setLead(r); setMessage(done); } catch (e) { setMessage((e as Error).message); }
  };
  const copy = (text: string) => run(async () => { await navigator.clipboard.writeText(text); }, 'Copied to clipboard.');

  if (!lead) return <p role="status" className="text-sm text-muted">{message || 'Loading enquiry…'}</p>;
  const c = lead.contact;

  return (
    <div className="w-full space-y-6">
      <p><Link href="/admin/leads" className="link text-sm">← Back to enquiries</Link></p>

      <AdminPageHeader
        title={<span className="flex flex-wrap items-center gap-3">{c.name}{c.company && `, ${c.company}`} <StatusBadge value={lead.status} /></span>}
        subtitle={
          <span className="flex flex-wrap items-center gap-4">
            <a className="link" href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener">{c.phone}</a>
            <a className="link" href={`mailto:${c.email}`}>{c.email}</a>
          </span>
        }
      />

      {lead.captcha === 'unverified' && (
        <p className="rounded-xl border border-chili/30 bg-chili/5 p-3.5 text-sm font-semibold text-chili">
          Warning: The security check could not be verified for this enquiry.
        </p>
      )}
      {message && <p role="status" className="rounded-xl border border-green/25 bg-mint px-4 py-2.5 text-sm font-semibold text-green-deep">{message}</p>}

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">Status &amp; internal notes</h2>
        <div className="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <label className="label text-sm">Pipeline status
            <select className="field mt-1 font-normal" value={lead.status} onChange={(e) => run(() => api(`/leads/${id}`, 'PATCH', { status: e.target.value }), 'Status saved.')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="label text-sm">Team notes
            <textarea className="field mt-1 font-normal" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </label>
        </div>
        <div>
          <button type="button" className="btn btn-solid" onClick={() => run(() => api(`/leads/${id}`, 'PATCH', { notes }), 'Notes saved.')}>Save notes</button>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="mb-3 text-base font-bold text-ink">Buyer enquiry details</h2>
        <pre className="whitespace-pre-wrap rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-4 font-sans text-sm leading-relaxed text-ink">{lead.leadMessage}</pre>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="text-base font-bold text-ink">Factory messages</h2>
        <p className="mb-4 text-xs text-muted">Buyer contact details are stripped. Review before forwarding to production.</p>
        <div className="space-y-4">
          {lead.factoryMessages.map((m: string, i: number) => (
            <div key={i} className="rounded-xl border border-[#e3e8de] bg-[#f8faf6] p-4">
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink">{m}</pre>
              <button type="button" className="btn btn-outline mt-3" onClick={() => copy(m)}>Copy factory message</button>
            </div>
          ))}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b border-[#e3e8de] px-5 py-3.5">
          <h2 className="text-base font-bold text-ink">Notification delivery</h2>
        </div>
        <table className="sheet">
          <tbody>
            {Object.entries(CHANNELS).map(([key, label]) => {
              const n = lead.notifications[key];
              return (
                <tr key={key}>
                  <th scope="row" className="font-semibold text-ink">{label}</th>
                  <td>
                    <StatusBadge value={n.status} />
                    {n.error && <span className="mt-1 block text-xs text-chili">{n.error}</span>}
                  </td>
                  <td className="text-right">
                    <button type="button" className="link cursor-pointer text-xs" onClick={() => run(() => api(`/leads/${id}/resend`, 'POST', { channels: [key] }), 'Send attempted. Check the status.')}>
                      Resend<span className="sr-only"> {label}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
