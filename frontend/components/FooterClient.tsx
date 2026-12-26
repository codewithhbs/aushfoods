'use client';
import { useEffect, useState } from 'react';

export function FooterNewsletter() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setDone(true);
    setEmail('');
  };

  return (
    <div className="rounded-2xl border border-white/12 bg-white/5 p-6 sm:p-8">
      <h2 className="font-serif text-2xl font-bold text-white">Subscribe Newsletter</h2>
      <p className="mt-2 text-sm text-white/75">
        Receive seasonal Indian spice harvests, lab COA updates, and bulk trade pricing.
      </p>
      {done ? (
        <p role="status" className="mt-4 rounded-xl bg-green/25 px-4 py-3 text-sm font-bold text-gold">
          Thank you for subscribing! We&apos;ll keep you updated.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            aria-label="Email Address"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-12 flex-1 rounded-full border border-white/20 bg-white/10 px-5 text-sm text-white placeholder:text-white/55 focus:border-gold focus:outline-none"
          />
          <button
            type="submit"
            className="min-h-12 shrink-0 cursor-pointer rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-white"
          >
            Sign Up
          </button>
        </form>
      )}
      <p className="mt-3 text-xs text-white/60">
        By subscribing, you accept our <a href="/privacy-policy" className="underline hover:text-gold">Privacy Policy</a>.
      </p>
    </div>
  );
}

export function ScrollTopButton() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 300);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed right-5 bottom-5 z-40 flex size-11 cursor-pointer items-center justify-center rounded-full bg-gold text-ink shadow-xl transition-transform hover:-translate-y-0.5 hover:bg-white"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
