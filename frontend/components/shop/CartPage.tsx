'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { openCheckout, type Pay } from '@/lib/pay';
import { STATES } from '@/lib/states';
import { inr } from '@/lib/types';
import { send, useCart } from './CartProvider';
import { Icon } from '../Icon';

export function CartPage({ c }: { c: any }) {
  const t = c.cart;
  const { ready, user, cart, error, setQty, reload, notify } = useCart();
  const [addresses, setAddresses] = useState<{ _id: string; label: string; address: string; state: string }[]>([]);
  const [address, setAddress] = useState('');
  const [state, setState] = useState('');
  useEffect(() => {
    if (!user) return;
    setAddress((a) => a || user.address || '');
    send('/shop/addresses').then(setAddresses).catch(() => {});
  }, [user]);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [online, setOnline] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; tax: number; total: number } | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);
  const [couponErr, setCouponErr] = useState('');
  const requestId = useRef('');
  const newAttempt = () => { requestId.current = crypto.randomUUID(); };
  // A changed cart is a new order; reopening the payment window is not.
  const contents = cart.items.map((i) => `${i.packId}:${i.qty}`).join();
  useEffect(() => {
    newAttempt();
    setAppliedCoupon(null);
    setCouponErr('');
  }, [contents]);
  useEffect(() => { send<{ razorpay: boolean }>('/shop/config').then((c) => setOnline(c.razorpay)).catch(() => {}); }, []);

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponBusy(true);
    setCouponErr('');
    try {
      const res = await send<{ code: string; discount: number; tax: number; total: number }>('/shop/coupon/validate', 'POST', { code: couponInput.trim() });
      setAppliedCoupon(res);
      setCouponInput(res.code);
      notify(`Coupon ${res.code} applied!`);
    } catch (e) {
      setAppliedCoupon(null);
      setCouponErr((e as Error).message);
    } finally {
      setCouponBusy(false);
    }
  }

  async function change(packId: string, qty: number) {
    setProblem('');
    try {
      await setQty(packId, qty);
      notify(qty ? 'Cart updated' : 'Removed from your cart');
    } catch (e) { setProblem((e as Error).message); }
  }

  async function order(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      const body = { ...Object.fromEntries(new FormData(e.currentTarget)), couponCode: appliedCoupon?.code || '', requestId: requestId.current };
      const { number, pay } = await send<{ number: string; pay: Pay | null }>('/shop/orders', 'POST', body);
      if (pay) {
        const result = await openCheckout(pay);
        if (!result) return setBusy(false); // closed: the cart is kept and the same order reopens
        // If confirming fails here, the webhook still records the payment.
        await send(`/shop/orders/${number}/verify`, 'POST', result).catch(() => {});
      }
      router.push(`/account/orders/${number}?placed=1`);
      reload();
    } catch (err) {
      newAttempt();
      setProblem((err as Error).message);
      setBusy(false);
    }
  }

  if (!ready) return <p className="py-8">…</p>;
  if (!cart.items.length) {
    return (
      <div className="mx-auto mt-8 max-w-md p-10 text-center">
        <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-mint text-green"><Icon name="cart" size={30} /></span>
        <p className="mt-4 text-lg font-bold">{t.empty}</p>
        <Link href="/shop" className="btn btn-solid mt-5">{t.browse}</Link>
        <span role="alert" className="mt-3 block text-chili">{error}</span>
      </div>
    );
  }

  const count = cart.items.reduce((n, i) => n + i.qty, 0);
  const step = 'flex size-10 cursor-pointer items-center justify-center text-lg font-bold hover:bg-mint disabled:cursor-default disabled:opacity-40';
  const choice = 'flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3 has-checked:border-green has-checked:bg-mint';

  return (
    <>
      <ol className="mt-6 flex flex-wrap gap-2 text-sm font-bold">
        {['Cart', user ? 'Delivery & payment' : 'Sign in', 'Order placed'].map((label, n) => (
          <li key={label} className={`flex items-center gap-2 rounded-full px-4 py-2 ${n === 0 ? 'bg-green text-white' : 'bg-mint text-muted'}`}><span>{n + 1}</span>{label}</li>
        ))}
      </ol>
      <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <section className="card p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="h3">{count} {count === 1 ? 'item' : 'items'}</h2>
              <Link href="/shop" className="link text-sm">Continue shopping</Link>
            </div>
            <ul className="mt-2">
              {cart.items.map((i) => (
                <li key={i.packId} className="flex gap-4 border-t border-line py-4">
                  <Link href={`/shop/${i.slug}`} tabIndex={-1} aria-hidden="true" className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-mint sm:size-28">{i.image?.url && <Image src={i.image.url} alt="" fill sizes="112px" className="object-cover" />}</Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-4">
                      <div className="min-w-0">
                        <Link href={`/shop/${i.slug}`} className="font-bold hover:text-green">{i.name}</Link>
                        <p className="text-sm text-muted">{i.packLabel} · {inr(i.price)} each</p>
                        {i.stock !== null && i.qty > i.stock && <p className="text-sm font-semibold text-chili">Only {i.stock} available</p>}
                      </div>
                      <p className="text-lg font-extrabold">{inr(i.total)}</p>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <div className="flex items-center overflow-hidden rounded-full border border-field">
                        <button type="button" aria-label={`One less ${i.name}`} className={step} disabled={i.qty <= 1} onClick={() => change(i.packId, i.qty - 1)}>−</button>
                        <input key={i.qty} type="number" min={1} max={i.stock ?? 10000} defaultValue={i.qty} aria-label={`${c.product.qty}: ${i.name} ${i.packLabel}`} className="h-10 w-14 border-x border-line text-center font-bold"
                          onBlur={(e) => Number(e.target.value) !== i.qty && change(i.packId, Math.max(1, Number(e.target.value)))}
                          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />
                        <button type="button" aria-label={`One more ${i.name}`} className={step} disabled={i.stock !== null && i.qty >= i.stock} onClick={() => change(i.packId, i.qty + 1)}>+</button>
                      </div>
                      <button type="button" onClick={() => change(i.packId, 0)} className="flex min-h-10 cursor-pointer items-center gap-1.5 text-sm font-semibold text-chili"><Icon name="trash" size={16} />{t.remove}</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {user && (
            <form id="checkout" onSubmit={order} onChange={newAttempt} className="card scroll-mt-44 p-4 sm:p-6">
              <h2 className="h3">{t.checkout}</h2>
              {addresses.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {addresses.map((a) => <button key={a._id} type="button" onClick={() => { setAddress(a.address); setState(a.state); newAttempt(); }} className="cursor-pointer rounded-full border border-green px-4 py-1.5 text-sm font-semibold text-green hover:bg-mint">Use {a.label}</button>)}
                </div>
              )}
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="label mb-0">{t.name}<input name="name" required minLength={2} defaultValue={user.name} autoComplete="name" className="field mt-1" /></label>
                <label className="label mb-0">{t.company}<input name="company" defaultValue={user.company} autoComplete="organization" className="field mt-1" /></label>
                <label className="label mb-0 sm:col-span-2">{t.address}<textarea name="address" required minLength={10} rows={3} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" className="field mt-1" /></label>
                <label className="label mb-0">{t.state}
                  <select name="state" required value={state} onChange={(e) => setState(e.target.value)} autoComplete="address-level1" className="field mt-1">
                    <option value="" disabled>{t.chooseState}</option>
                    {STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
                <label className="label mb-0">{t.gstin}<input name="gstin" maxLength={15} className="field mt-1 uppercase" /></label>
                <label className="label mb-0 sm:col-span-2">{t.note}<textarea name="note" rows={2} className="field mt-1" /></label>
              </div>
              <fieldset className="mt-4">
                <legend className="label">{t.payment}</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  <label className={choice}><input type="radio" name="paymentMethod" value="cod" defaultChecked className="accent-green" />{t.cod}</label>
                  <label className={choice}><input type="radio" name="paymentMethod" value="bank" className="accent-green" />{t.bank}</label>
                  {online && <label className={choice}><input type="radio" name="paymentMethod" value="razorpay" className="accent-green" />{t.razorpay}</label>}
                </div>
              </fieldset>
            </form>
          )}
        </div>

        <aside className="card p-5 lg:sticky lg:top-24">
          <h2 className="h3">Order summary</h2>
          {user && (
            <div className="mt-4 rounded-xl border border-line bg-cream/60 p-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  className="field min-h-10! flex-1 bg-white px-3 text-xs uppercase"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={() => { setAppliedCoupon(null); setCouponInput(''); setCouponErr(''); }}
                    className="btn btn-outline min-h-10! px-3! text-xs!"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={couponBusy || !couponInput.trim()}
                    onClick={applyCoupon}
                    className="btn btn-solid min-h-10! px-4! text-xs!"
                  >
                    {couponBusy ? '…' : 'Apply'}
                  </button>
                )}
              </div>
              {appliedCoupon && (
                <p className="mt-2 text-xs font-bold text-green-deep">
                  ✓ {appliedCoupon.code} applied — you save {inr(appliedCoupon.discount)}
                </p>
              )}
              {couponErr && <p role="alert" className="mt-2 text-xs font-semibold text-chili">{couponErr}</p>}
            </div>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-y-2">
            <dt>{t.subtotal}</dt><dd className="text-right">{inr(cart.subtotal)}</dd>
            {(appliedCoupon?.discount ?? cart.discount) > 0 && (
              <>
                <dt className="font-semibold text-green-deep">{t.discount}{appliedCoupon ? ` (${appliedCoupon.code})` : ''}</dt>
                <dd className="text-right font-semibold text-green-deep">−{inr(appliedCoupon?.discount ?? cart.discount)}</dd>
              </>
            )}
            <dt>{t.tax}</dt><dd className="text-right">{inr(appliedCoupon?.tax ?? cart.tax)}</dd>
            <dt className="border-t border-line pt-3 text-lg font-extrabold">{t.total}</dt>
            <dd className="border-t border-line pt-3 text-right text-lg font-extrabold">{inr(appliedCoupon?.total ?? cart.total)}</dd>
          </dl>
          <p role="alert" className="mt-3 text-chili">{problem || error}</p>
          {user ? (
            <button form="checkout" className="btn btn-solid w-full rounded-full!" disabled={busy}>{busy ? t.placing : `${t.place} · ${inr(appliedCoupon?.total ?? cart.total)}`}</button>
          ) : (
            <>
              <Link href="/login?next=/cart" className="btn btn-solid w-full rounded-full!">{t.signInFirst}</Link>
              <Link href="/register?next=/cart" className="btn btn-outline mt-2 w-full rounded-full!">Create an account</Link>
            </>
          )}
          <ul className="mt-4 space-y-2 text-sm text-muted">
            {[['shield', 'Batch COA with every shipment'], ['box', 'Food-grade export packing'], ['truck', 'Freight confirmed before dispatch']].map(([icon, text]) => <li key={text} className="flex items-center gap-2"><Icon name={icon} size={16} className="text-green" />{text}</li>)}
          </ul>
        </aside>
      </div>
    </>
  );
}
