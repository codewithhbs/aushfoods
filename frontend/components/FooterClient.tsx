'use client';
import { useState } from 'react';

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
    <div className="border-b border-white/10">
      <div className="wrap flex flex-col justify-between gap-6 py-8 md:flex-row md:items-center">
        <div>
          <h2 className="font-sans text-lg font-bold text-white">Get exclusive bulk deals &amp; harvest updates</h2>
          <p className="mt-1 text-sm text-white/60">
            Trusted by food manufacturers &amp; export buyers. Receive seasonal spice availability and trade pricing.
          </p>
        </div>
        {done ? (
          <p role="status" className="rounded-lg border border-green/40 bg-green/15 px-4 py-2.5 text-sm font-medium text-[#8be890]">
            Thank you for subscribing! We&apos;ll keep you updated.
          </p>
        ) : (
          <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2.5 sm:flex-row">
            <input
              type="email"
              required
              aria-label="Enter your email address"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 flex-1 rounded-lg border border-white/15 bg-[#1a1f1c] px-4 text-sm text-white placeholder:text-white/45 focus:border-green focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-green px-5 text-sm font-semibold text-white transition-colors hover:bg-green-deep"
            >
              Subscribe <span aria-hidden="true">→</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ScrollTopButton() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Scroll to top"
      title="Back to top"
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white text-[#101311] shadow-md transition-transform hover:-translate-y-0.5 hover:bg-gold"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
