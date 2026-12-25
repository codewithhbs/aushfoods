'use client';
import Script from 'next/script';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CatalogItem } from '@/lib/types';

interface Item {
  key: number; productId: string; productName: string; pillar: string; application: string;
  quantity: string; unit: 'g' | 'kg' | 'mt';
  form: string; mesh: string; purity: string; moisture: string; keySpec: string;
  certifications: string[]; packaging: string; notes: string;
}
interface Props {
  orderType: 'bulk' | 'sample';
  text: any;
  catalog: CatalogItem[];
  pillars: { slug: string; name: string }[];
  applications: string[];
  certifications: string[];
}

declare global {
  interface Window { turnstile?: { render(el: HTMLElement, o: object): string; reset(id?: string): void; remove(id: string): void } }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const blankSpecs = { form: '', mesh: '', purity: '', moisture: '', keySpec: '', certifications: [] as string[], packaging: '' };
const blank = (key: number, type: 'bulk' | 'sample'): Item => ({
  key, productId: '', productName: '', pillar: '', application: '', quantity: '', unit: type === 'sample' ? 'g' : 'kg', notes: '', ...blankSpecs,
});
const specsFrom = (p?: CatalogItem) =>
  p ? { form: p.form || '', mesh: p.mesh || '', purity: p.purity || '', moisture: p.moisture || '', keySpec: p.keySpec || '', certifications: p.certifications || [], packaging: p.packaging || '' } : blankSpecs;

function Field({ label, error, children }: { label: string; error?: string; children: (p: { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }) => React.ReactNode }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="label">{label}</label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-e` : undefined })}
      {error && <p id={`${id}-e`} className="mt-1 text-sm font-semibold text-chili">{error}</p>}
    </div>
  );
}

function ProductSearch({ item, items, text, error, onPick }: {
  item: Item; items: CatalogItem[]; text: any; error?: string; onPick: (name: string, p?: CatalogItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const list = useId();
  const q = item.productName.trim().toLowerCase();
  const matches = items.filter((p) => item.productId || p.name.toLowerCase().includes(q));
  const exact = items.some((p) => p.name.toLowerCase() === q);
  const options: (CatalogItem | null)[] = q && !exact ? [...matches, null] : matches; // null = use as unlisted

  const choose = (p: CatalogItem | null) => {
    onPick(p ? p.name : item.productName.trim(), p || undefined);
    setOpen(false);
    setActive(-1);
  };

  return (
    <Field label={text.product} error={error}>
      {(a) => (
        <div className="relative">
          <input {...a} className="field" role="combobox" aria-expanded={open} aria-controls={list} aria-autocomplete="list"
            aria-activedescendant={open && active >= 0 ? `${list}-${active}` : undefined}
            autoComplete="off" maxLength={120} placeholder={text.productHint} value={item.productName}
            onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}
            onChange={(e) => {
              const found = items.find((p) => p.name.toLowerCase() === e.target.value.trim().toLowerCase());
              onPick(e.target.value, found);
              setOpen(true);
              setActive(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setOpen(true);
                const next = active + (e.key === 'ArrowDown' ? 1 : -1);
                const i = (next + options.length) % Math.max(options.length, 1);
                setActive(i);
                document.getElementById(`${list}-${i}`)?.scrollIntoView({ block: 'nearest' });
              } else if (e.key === 'Enter') {
                e.preventDefault();
                if (open && active >= 0 && options[active] !== undefined) choose(options[active]);
                else setOpen(false);
              } else if (e.key === 'Escape') setOpen(false);
            }}
          />
          <ul id={list} role="listbox" aria-label={text.product} hidden={!open || !options.length} className="absolute inset-x-0 top-full z-20 max-h-64 overflow-y-auto border border-ink bg-white shadow-lg">
            {options.map((p, i) => (
              <li key={p?.id || 'unlisted'} id={`${list}-${i}`} role="option" aria-selected={i === active}
                onPointerDown={(e) => e.preventDefault()} onClick={() => choose(p)}
                className={`cursor-pointer border-b border-line px-3 py-2.5 hover:bg-tint ${i === active ? 'bg-tint font-semibold' : ''}`}>
                {p ? p.name : `${text.unlisted}: “${item.productName.trim()}”`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Field>
  );
}

export function QuoteForm({ orderType: initialType, text, catalog, pillars, applications, certifications }: Props) {
  const t = text.fields;
  const [step, setStep] = useState(0);
  const [orderType, setOrderType] = useState(initialType);
  const [items, setItems] = useState<Item[]>([blank(1, initialType)]);
  const [contact, setContact] = useState({ name: '', company: '', phone: '', email: '' });
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [token, setToken] = useState('');
  const [captchaReady, setCaptchaReady] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const captcha = useRef<HTMLDivElement>(null);
  const widget = useRef<string | undefined>(undefined);
  const moved = useRef(false);

  const patch = useCallback((key: number, p: Partial<Item>) => setItems((list) => list.map((i) => (i.key === key ? { ...i, ...p } : i))), []);

  // Prefill from "Get Quote" on a product page.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get('product');
    const p = catalog.find((c) => c.slug === wanted);
    if (p) setItems((list) => [{ ...list[0], productId: p.id, productName: p.name, pillar: p.pillar, ...specsFrom(p) }, ...list.slice(1)]);
  }, [catalog]);

  useEffect(() => { if (window.turnstile) setCaptchaReady(true); }, []);
  useEffect(() => {
    if (step !== 3 || !SITE_KEY || !captchaReady || !captcha.current || state === 'done') return;
    widget.current = window.turnstile!.render(captcha.current, { sitekey: SITE_KEY, theme: 'light', callback: setToken, 'expired-callback': () => setToken('') });
    return () => { if (widget.current) window.turnstile?.remove(widget.current); setToken(''); };
  }, [step, captchaReady, state]);

  useEffect(() => {
    if (moved.current) form.current?.querySelector<HTMLElement>('[data-step-title]')?.focus();
  }, [step]);

  const setType = (type: 'bulk' | 'sample') => {
    setOrderType(type);
    setItems((list) => list.map((i) => ({ ...i, unit: type === 'sample' ? 'g' : 'kg', quantity: '' })));
  };

  // The same rules run again on the server.
  function validate(s: number) {
    const e: Record<string, string> = {};
    items.forEach((i, n) => {
      if (s === 0 && i.productName.trim().length < 2) e[`items.${n}.productName`] = 'Choose or type a product';
      if (s === 1) {
        const q = Number(i.quantity);
        if (!(q > 0) || q > 1_000_000) e[`items.${n}.quantity`] = 'Enter a quantity';
        else if (orderType === 'sample' && (q < 100 || q > 500)) e[`items.${n}.quantity`] = 'Samples are 100 g to 500 g';
      }
    });
    if (s === 3) {
      if (contact.name.trim().length < 2) e['contact.name'] = 'Enter your name';
      if (contact.company.trim().length < 2) e['contact.company'] = 'Enter your company';
      const digits = contact.phone.replace(/\D/g, '').length;
      if (!/^\+[\d\s().-]{7,24}$/.test(contact.phone.trim()) || digits < 8 || digits > 15) e['contact.phone'] = 'Start with + and your country code';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact.email.trim())) e['contact.email'] = 'Enter a valid email';
    }
    return e;
  }

  const go = (s: number) => { moved.current = true; setMessage(''); setStep(s); };
  const focusError = () => requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(step);
    setErrors(found);
    if (Object.keys(found).length) return focusError();
    if (step < 3) return go(step + 1);
    if (SITE_KEY && !token) return setMessage('Please complete the security check.');

    setState('sending');
    setMessage('');
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderType, contact, website, turnstileToken: token, items: items.map(({ key, ...i }) => ({ ...i, quantity: Number(i.quantity) })) }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        setState('done');
        (window as any).gtag?.('event', 'generate_lead', { order_type: orderType });
        return;
      }
      setErrors(body.fields || {});
      setMessage(body.error || 'We could not send your enquiry. Please try again.');
      const first = Object.keys(body.fields || {})[0] || '';
      if (first.startsWith('items.')) setStep(first.endsWith('productName') ? 0 : first.endsWith('quantity') ? 1 : 2);
    } catch {
      setMessage('No connection. Your entries are still here; please try again.');
    }
    setState('idle');
    window.turnstile?.reset(widget.current);
    setToken('');
  }

  if (state === 'done') {
    return (
      <div role="status" className="mt-10 border-t-[3px] border-green pt-6">
        <h2 className="h2" tabIndex={-1} ref={(el) => el?.focus()}>{text.success.title}</h2>
        <p className="lead mt-3">{text.success.text}</p>
        <button type="button" className="btn btn-outline mt-6" onClick={() => { setItems([blank(1, orderType)]); setStep(0); setState('idle'); }}>{text.success.again}</button>
      </div>
    );
  }

  const title = [t.sourceTitle, t.quantityTitle, t.specsTitle, t.contactTitle][step];
  const heading = (i: Item, n: number) => (items.length > 1 || step > 0 ? i.productName || `${t.item} ${n + 1}` : '');

  return (
    <form ref={form} onSubmit={submit} noValidate className="mt-10">
      {SITE_KEY && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={() => setCaptchaReady(true)} />}
      <ol className="grid grid-cols-4 gap-2 text-sm">
        {text.steps.map((s: string, n: number) => (
          <li key={s} aria-current={n === step ? 'step' : undefined} className={`border-t-[3px] pt-2 ${n <= step ? 'border-green' : 'border-line'} ${n === step ? 'font-bold' : 'text-muted'}`}>
            {n + 1}. <span>{s}</span>
          </li>
        ))}
      </ol>
      <h2 data-step-title tabIndex={-1} className="h3 mt-8">{title}</h2>
      {step === 2 && <p className="mt-1 text-muted">{t.specsHint}</p>}
      <noscript><p className="mt-4 font-semibold text-chili">This form needs JavaScript. Please email us instead.</p></noscript>

      {step < 3 && items.map((i, n) => (
        <fieldset key={i.key} className="mt-6 min-w-0 border-t border-ink pt-4">
          <legend className={heading(i, n) ? 'pr-3 font-serif text-lg font-semibold' : 'sr-only'}>{heading(i, n) || `${t.item} ${n + 1}`}</legend>

          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.pillar}>
                {(a) => (
                  <select {...a} className="field" value={i.pillar} onChange={(e) => patch(i.key, { pillar: e.target.value, productId: '', productName: '', ...blankSpecs })}>
                    <option value="">{t.allPillars}</option>
                    {pillars.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
                  </select>
                )}
              </Field>
              <ProductSearch item={i} text={t} error={errors[`items.${n}.productName`]} items={catalog.filter((c) => !i.pillar || c.pillar === i.pillar)}
                onPick={(name, p) => patch(i.key, { productName: name, productId: p?.id || '', ...(p ? { pillar: p.pillar, ...specsFrom(p) } : i.productId ? blankSpecs : {}) })} />
              <Field label={t.application}>
                {(a) => (
                  <select {...a} className="field" value={i.application} onChange={(e) => patch(i.key, { application: e.target.value })}>
                    <option value="">{t.applicationNone}</option>
                    {applications.map((x) => <option key={x}>{x}</option>)}
                  </select>
                )}
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="grid grid-cols-[minmax(0,1fr)_9rem] items-start gap-4">
              <Field label={t.quantity} error={errors[`items.${n}.quantity`]}>
                {(a) => <input {...a} className="field" type="number" inputMode="decimal" min={orderType === 'sample' ? 100 : 0} max={orderType === 'sample' ? 500 : 1000000} step="any" value={i.quantity} onChange={(e) => patch(i.key, { quantity: e.target.value })} />}
              </Field>
              <Field label={t.unit}>
                {(a) => (
                  <select {...a} className="field" value={i.unit} onChange={(e) => patch(i.key, { unit: e.target.value as Item['unit'] })}>
                    {orderType === 'sample' ? <option value="g">{t.grams}</option> : (<><option value="kg">{t.kg}</option><option value="mt">{t.mt}</option></>)}
                  </select>
                )}
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {([['form', t.form, text.formOptions], ['mesh', t.mesh], ['purity', t.purity, text.purityOptions], ['moisture', t.moisture], ['keySpec', t.keySpec], ['packaging', t.packaging]] as const).map(([k, label, options]) => (
                <Field key={k} label={label} error={errors[`items.${n}.${k}`]}>
                  {(a) => (
                    <>
                      <input {...a} className="field" list={options ? `${a.id}-l` : undefined} maxLength={k === 'keySpec' ? 200 : k === 'packaging' ? 150 : 80} value={i[k]} onChange={(e) => patch(i.key, { [k]: e.target.value })} />
                      {options && <datalist id={`${a.id}-l`}>{options.map((o: string) => <option key={o} value={o} />)}</datalist>}
                    </>
                  )}
                </Field>
              ))}
              <fieldset className="sm:col-span-2">
                <legend className="label">{t.certifications}</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {[...new Set([...certifications, ...i.certifications])].map((c) => (
                    <label key={c} className="flex min-h-8 items-center gap-2">
                      <input type="checkbox" className="size-4 accent-green" checked={i.certifications.includes(c)}
                        onChange={(e) => patch(i.key, { certifications: e.target.checked ? [...i.certifications, c] : i.certifications.filter((x) => x !== c) })} />
                      {c}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="sm:col-span-2">
                <Field label={t.notes}>
                  {(a) => <textarea {...a} className="field" rows={3} maxLength={600} value={i.notes} onChange={(e) => patch(i.key, { notes: e.target.value })} />}
                </Field>
              </div>
            </div>
          )}

          {step === 0 && items.length > 1 && (
            <button type="button" className="mt-3 cursor-pointer text-sm font-semibold text-chili underline" onClick={() => { setItems(items.filter((x) => x.key !== i.key)); setErrors({}); }}>{t.remove}</button>
          )}
        </fieldset>
      ))}

      {step === 0 && items.length < 10 && (
        <button type="button" className="btn btn-outline mt-6" onClick={() => setItems([...items, blank(Math.max(...items.map((i) => i.key)) + 1, orderType)])}>{t.addProduct}</button>
      )}

      {step === 1 && (
        <fieldset className="mt-8">
          <legend className="label">{t.orderType}</legend>
          {(['bulk', 'sample'] as const).map((v) => (
            <label key={v} className="flex min-h-10 items-center gap-2">
              <input type="radio" name="orderType" className="size-4 accent-green" checked={orderType === v} onChange={() => setType(v)} />
              {t[v]}
            </label>
          ))}
        </fieldset>
      )}

      {step === 3 && (
        <div className="mt-6 grid gap-4 border-t border-ink pt-4 sm:grid-cols-2">
          {([['name', t.name, 'name', 'text'], ['company', t.company, 'organization', 'text'], ['phone', t.phone, 'tel', 'tel'], ['email', t.email, 'email', 'email']] as const).map(([k, label, auto, type]) => (
            <Field key={k} label={label} error={errors[`contact.${k}`]}>
              {(a) => <input {...a} className="field" type={type} autoComplete={auto} required value={contact[k]} onChange={(e) => setContact({ ...contact, [k]: e.target.value })} />}
            </Field>
          ))}
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          </div>
          {SITE_KEY && <div ref={captcha} className="min-h-[65px] sm:col-span-2" />}
          <p className="text-sm text-muted sm:col-span-2">{text.privacyNote} <a href="/privacy-policy" className="underline">{text.privacyLink}</a></p>
        </div>
      )}

      <p role="alert" className="mt-4 font-semibold text-chili">{message}</p>
      <div className="mt-4 flex justify-between gap-3">
        {step > 0 ? <button type="button" className="btn btn-outline" onClick={() => { setErrors({}); go(step - 1); }}>{t.back}</button> : <span />}
        <button type="submit" className="btn btn-solid" disabled={state === 'sending'}>{state === 'sending' ? t.sending : step === 3 ? t.submit : t.next}</button>
      </div>
    </form>
  );
}
