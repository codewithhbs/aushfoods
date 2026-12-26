'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function HomeContactForm() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [productName, setProductName] = useState('');
  const [orderType, setOrderType] = useState<'bulk' | 'sample'>('bulk');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const normalizedPhone = phone.trim().startsWith('+') ? phone.trim() : `+91 ${phone.trim()}`;
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderType,
          contact: {
            name: name.trim(),
            email: email.trim(),
            phone: normalizedPhone,
            company: company.trim() || 'Individual Buyer',
          },
          items: [
            {
              productName: productName.trim() || 'Natural Food Ingredient Enquiry',
              quantity: orderType === 'sample' ? 250 : 100,
              unit: orderType === 'sample' ? 'g' : 'kg',
              notes: notes.trim(),
            },
          ],
          website: '',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Could not send enquiry. Please check your phone number (+country code) and email.');
        return;
      }
      setDone(true);
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setProductName('');
      setNotes('');
      router.push('/thank-you');
    } catch {
      setError('Network error. Please try again or reach us on WhatsApp.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="flex h-full min-h-[22rem] flex-col items-center justify-center rounded-2xl bg-cream p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-green text-2xl font-bold text-white">✓</span>
        <h3 className="mt-4 font-serif text-2xl font-bold text-ink">Enquiry Received!</h3>
        <p className="mt-2 max-w-md text-sm text-muted">
          Thank you for reaching out. Our New Delhi export desk will reply shortly with pricing and batch-specific COA details.
        </p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-6 cursor-pointer rounded-full bg-gold px-7 py-3 text-sm font-bold text-ink transition-colors hover:bg-ink hover:text-white"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  const inputCls =
    'w-full rounded-lg border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-muted/80 outline-none transition-colors focus:border-green focus:ring-2 focus:ring-green/15';

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="text"
          required
          minLength={2}
          maxLength={80}
          placeholder="Your Full Name"
          aria-label="Your Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
        <input
          type="email"
          required
          maxLength={120}
          placeholder="Your Email Address"
          aria-label="Your Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
        <input
          type="tel"
          required
          placeholder="WhatsApp / Phone (+91 ...)"
          aria-label="WhatsApp or Phone Number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputCls}
        />
        <input
          type="text"
          required
          minLength={2}
          maxLength={100}
          placeholder="Company / Brand Name"
          aria-label="Company or Brand Name"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className={inputCls}
        />
        <input
          type="text"
          required
          minLength={2}
          maxLength={120}
          placeholder="Ingredient / Product Name"
          aria-label="Ingredient or Product Name"
          value={productName}
          onChange={(e) => setProductName(e.target.value)}
          className={inputCls}
        />
        <select
          aria-label="Order Type"
          value={orderType}
          onChange={(e) => setOrderType(e.target.value as 'bulk' | 'sample')}
          className={inputCls}
        >
          <option value="bulk">Bulk Commercial Order</option>
          <option value="sample">R&amp;D Lab Sample (100g–500g)</option>
        </select>
      </div>

      <textarea
        rows={4}
        maxLength={600}
        placeholder="Tell Us About Your Specification & Quantity Requirements"
        aria-label="Specification and Quantity Notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={`${inputCls} resize-y`}
      />

      {error && (
        <p role="alert" className="rounded-lg bg-chili/10 px-4 py-2.5 text-sm font-semibold text-chili">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-gold px-7 text-sm font-extrabold text-ink shadow-sm transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-white disabled:cursor-progress disabled:opacity-60"
      >
        <span>{busy ? 'Sending…' : 'Send Your Message'}</span>
        <span aria-hidden="true">↗</span>
      </button>
    </form>
  );
}
