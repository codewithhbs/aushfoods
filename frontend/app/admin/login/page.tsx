'use client';
import Image from 'next/image';
import Link from 'next/link';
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
    setError('');
    try {
      await api('/login', 'POST', { email, password });
      window.location.assign('/admin/dashboard');
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-gradient-to-br from-[#08240b] via-[#0d3b13] to-[#06610b] px-4 py-12">
      <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 size-96 rounded-full bg-green/20 blur-3xl" aria-hidden="true" />

      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/15 bg-white shadow-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-green via-gold to-chili" />
        <div className="p-8 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <Image src="/brand/logo.png" alt="Aushfoods" width={180} height={118} className="h-12 w-auto object-contain" priority />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-deep">
              <Icon name="shield" size={14} /> Admin
            </span>
          </div>

          <div className="mt-6">
            <h1 className="font-sans text-2xl font-extrabold tracking-tight text-ink">Welcome back</h1>
            <p className="mt-1 text-sm text-muted">Sign in to manage orders, POS billing, inventory, and content.</p>
          </div>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <label className="block">
              <span className="label text-sm">Email address</span>
              <input
                className="field mt-1 font-normal"
                type="email"
                autoComplete="username"
                placeholder="admin@aushfoods.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="block">
              <span className="label text-sm">Password</span>
              <input
                className="field mt-1 font-normal"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p role="alert" className="rounded-lg border border-chili/25 bg-chili/5 px-3.5 py-2.5 text-sm font-medium text-chili">
                {error}
              </p>
            )}

            <button className="btn btn-solid h-11 w-full text-base shadow-sm" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in to dashboard'}
            </button>
          </form>

          <div className="mt-6 border-t border-line/70 pt-4 text-center">
            <Link href="/" className="text-xs font-semibold text-muted transition-colors hover:text-green">
              ← Return to Aushfoods storefront
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
