'use client';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { send, useCart } from './CartProvider';

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

export function LoginForm({ t, next, register }: { t: any; next: string; register?: boolean }) {
  const { signedIn, setUser, notify } = useCart();
  const [details, setDetails] = useState({ name: '', company: '', email: '' });
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [code, setCode] = useState('');
  const [token, setToken] = useState('');
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [captchaReady, setCaptchaReady] = useState(false);
  const captcha = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);

  useEffect(() => { if (window.turnstile) setCaptchaReady(true); }, []);
  useEffect(() => {
    if (!SITE_KEY || !captchaReady || !captcha.current) return;
    widget.current = window.turnstile!.render(captcha.current, { sitekey: SITE_KEY, theme: 'light', callback: setToken, 'expired-callback': () => setToken('') });
    return () => { if (widget.current) window.turnstile?.remove(widget.current); };
  }, [captchaReady]);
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
      try {
        const r = await send<{ phone: string }>('/auth/otp', 'POST', { phone, turnstileToken: token });
        setSentTo(r.phone);
        setWait(60);
      } finally {
        window.turnstile?.reset(widget.current);
        setToken('');
      }
    });

  const verify = () =>
    run(async () => {
      const { user } = await send('/auth/verify', 'POST', { phone: sentTo, code });
      // An existing account keeps what it already has.
      const account = register && !user.name ? (await send('/auth/me', 'PATCH', { ...details, address: user.address || '' })).user : user;
      await signedIn(account);
      setUser(account);
      notify(register && !user.name ? 'Account created. Welcome!' : 'You are signed in');
      router.replace(next);
    });

  return (
    <form className="mt-6 space-y-4" onSubmit={(e) => { e.preventDefault(); sentTo ? verify() : request(); }}>
      {SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setCaptchaReady(true)} />}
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
      <div ref={captcha} />
      <p role="alert" className="text-chili">{error}</p>
      <button className="btn btn-solid w-full rounded-full!" disabled={busy}>{sentTo ? t.verify : t.send}</button>
      {sentTo && (
        <div className="flex justify-between">
          <button type="button" className="link cursor-pointer" onClick={() => { setSentTo(''); setCode(''); setError(''); }}>{t.change}</button>
          <button type="button" className="link cursor-pointer disabled:opacity-50" disabled={wait > 0 || busy} onClick={request}>{t.resend}{wait > 0 && ` (${wait})`}</button>
        </div>
      )}
    </form>
  );
}
