'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { send, useCart } from './CartProvider';

export function LoginForm({ t, next, register }: { t: any; next: string; register?: boolean }) {
  const { signedIn, setUser, notify } = useCart();
  const [details, setDetails] = useState({ name: '', company: '', email: '' });
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [devCode, setDevCode] = useState('');
  const [code, setCode] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await fn(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  }

  const request = () =>
    run(async () => {
      const r = await send<{ phone: string; devCode?: string }>('/auth/otp', 'POST', { phone });
      setSentTo(r.phone);
      setDevCode(r.devCode || '');
      setWait(60);
    });

  const verify = () =>
    run(async () => {
      const { user } = await send('/auth/verify', 'POST', { phone: sentTo, code });
      const account = register && !user.name ? (await send('/auth/me', 'PATCH', { ...details, address: user.address || '' })).user : user;
      await signedIn(account);
      setUser(account);
      notify(register && !user.name ? 'Account created. Welcome!' : 'You are signed in');
      router.replace(next);
    });

  return (
    <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); sentTo ? verify() : request(); }}>
      {register && !sentTo && (
        <div className="grid gap-4 sm:grid-cols-2">
          {([['name', 'Full name', 'text', 'name'], ['company', 'Company (optional)', 'text', 'organization'], ['email', 'Email (optional)', 'email', 'email']] as const).map(([k, label, type, auto]) => (
            <label key={k} className={`label mb-0 ${k === 'email' ? 'sm:col-span-2' : ''}`}>{label}
              <input type={type} autoComplete={auto} required={k === 'name'} minLength={k === 'name' ? 2 : undefined} value={details[k]} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} className="field mt-1" />
            </label>
          ))}
        </div>
      )}
      <label className="label">{t.phone}
        <input type="tel" inputMode="tel" autoComplete="tel" required readOnly={!!sentTo} value={phone} onChange={(e) => setPhone(e.target.value)} className="field mt-1" />
        <span className="mt-1 block text-sm font-normal text-muted">{t.phoneHint}</span>
      </label>
      {sentTo && (
        <label className="label">{t.code}
          <input inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} className="field mt-1 tracking-[0.4em]" />
        </label>
      )}
      {sentTo && devCode && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          <span className="font-semibold">Development OTP:</span>{' '}
          <button type="button" className="font-mono font-bold tracking-widest underline cursor-pointer" onClick={() => setCode(devCode)}>
            {devCode}
          </button>
          <span className="ml-2 text-xs text-amber-700">(click to fill)</span>
        </div>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-chili">{error}</p>}
      <button className="btn btn-solid w-full rounded-full!" disabled={busy}>{sentTo ? t.verify : t.send}</button>
      {sentTo && (
        <div className="flex justify-between text-sm">
          <button type="button" className="link cursor-pointer" onClick={() => { setSentTo(''); setDevCode(''); setCode(''); setError(''); }}>{t.change}</button>
          <button type="button" className="link cursor-pointer disabled:opacity-50" disabled={wait > 0 || busy} onClick={request}>{t.resend}{wait > 0 && ` (${wait})`}</button>
        </div>
      )}
    </form>
  );
}
