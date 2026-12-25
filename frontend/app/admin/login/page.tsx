'use client';
import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api('/login', 'POST', { email, password });
      window.location.assign('/admin/dashboard');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gradient-to-br from-[#0f3d14] to-green px-4 py-10">
      <div className="card w-full max-w-sm p-8">
        <span className="flex size-14 items-center justify-center rounded-full bg-mint text-green"><Icon name="shield" size={28} /></span>
        <h1 className="page-title mt-4">Aushfoods admin</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage orders, products and content.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="label">Email<input className="field mt-1 font-normal" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="label">Password<input className="field mt-1 font-normal" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          <p role="alert" className="text-chili">{error}</p>
          <button className="btn btn-solid w-full" disabled={busy}>Sign in</button>
        </form>
      </div>
    </main>
  );
}
