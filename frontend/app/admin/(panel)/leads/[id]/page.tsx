'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';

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
  const copy = (text: string) => run(async () => { await navigator.clipboard.writeText(text); }, 'Copied.');

  if (!lead) return <p role="status">{message || 'Loading…'}</p>;
  const c = lead.contact;

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Link href="/admin/leads" className="underline">Back to leads</Link>
        <h1 className="mt-4 text-2xl">{c.name}, {c.company}</h1>
        <p><a className="link" href={`https://wa.me/${c.phone.replace(/\D/g, '')}`} target="_blank" rel="noopener">{c.phone}</a> <a className="link ml-4" href={`mailto:${c.email}`}>{c.email}</a></p>
        {lead.captcha === 'unverified' && <p className="text-chili">The security check could not be verified for this enquiry.</p>}
        <p role="status" className="min-h-6 font-semibold">{message}</p>
      </div>

      <section className="space-y-3">
        <label className="label">Status
          <select className="field max-w-48 font-normal" value={lead.status} onChange={(e) => run(() => api(`/leads/${id}`, 'PATCH', { status: e.target.value }), 'Status saved.')}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="label">Notes<textarea className="field font-normal" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
        <button type="button" className="btn btn-outline" onClick={() => run(() => api(`/leads/${id}`, 'PATCH', { notes }), 'Notes saved.')}>Save notes</button>
      </section>

      <section>
        <h2 className="mb-2 text-lg">Enquiry</h2>
        <pre className="whitespace-pre-wrap border border-line bg-tint p-4 font-sans">{lead.leadMessage}</pre>
      </section>

      <section>
        <h2 className="mb-1 text-lg">Factory messages</h2>
        <p className="mb-3 text-muted">Buyer details are removed. Read before forwarding.</p>
        {lead.factoryMessages.map((m: string, i: number) => (
          <div key={i} className="mb-4">
            <pre className="whitespace-pre-wrap border border-line bg-tint p-4 font-sans">{m}</pre>
            <button type="button" className="btn btn-solid mt-2" onClick={() => copy(m)}>Copy factory message</button>
          </div>
        ))}
      </section>

      <section>
        <h2 className="mb-2 text-lg">Notifications</h2>
        <table className="sheet">
          <tbody>
            {Object.entries(CHANNELS).map(([key, label]) => {
              const n = lead.notifications[key];
              return (
                <tr key={key}>
                  <th scope="row">{label}</th>
                  <td className="capitalize">{n.status}{n.error && <span className="block text-sm normal-case text-chili">{n.error}</span>}</td>
                  <td className="text-right"><button type="button" className="link cursor-pointer" onClick={() => run(() => api(`/leads/${id}/resend`, 'POST', { channels: [key] }), 'Send attempted. Check the status.')}>Resend<span className="sr-only"> {label}</span></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
