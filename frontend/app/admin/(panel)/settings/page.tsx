'use client';
import { useEffect, useState } from 'react';
import { api } from '@/components/admin/api';
import { Field } from '@/components/admin/Fields';
import { settingsFields } from '@/components/admin/resources';

export default function SettingsPage() {
  const [doc, setDoc] = useState<any>(null);
  const [status, setStatus] = useState('');

  useEffect(() => { api('/settings').then(setDoc).catch((e) => setStatus(e.message)); }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus('Saving…');
    try {
      const body = { ...doc, certifications: (doc.certifications || []).map((c: string) => c.trim()).filter(Boolean), socials: (doc.socials || []).filter((s: any) => s.url) };
      setDoc(await api('/settings', 'PUT', body));
      setStatus('Saved.');
    } catch (err) { setStatus((err as Error).message); }
  }

  if (!doc) return <p role="status">{status || 'Loading…'}</p>;
  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <h1 className="text-2xl">Settings</h1>
      {settingsFields.map((f) => <Field key={f.key} def={f} value={doc[f.key]} options={{}} certifications={[]} onChange={(v) => setDoc((d: any) => ({ ...d, [f.key]: v }))} />)}
      <div className="flex items-center gap-3"><button className="btn btn-solid">Save</button><span role="status">{status}</span></div>
    </form>
  );
}
