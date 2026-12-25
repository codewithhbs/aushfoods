'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { openCheckout } from '@/lib/pay';
import { STATES } from '@/lib/states';
import { inr } from '@/lib/types';
import { Icon } from '../Icon';
import { send, useCart } from './CartProvider';

export const STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'];
export const day = (d: string) => new Date(d).toLocaleDateString('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

function useSignedIn(next: string) {
  const ctx = useCart();
  const router = useRouter();
  useEffect(() => { if (ctx.ready && !ctx.user) router.replace(`/login?next=${encodeURIComponent(next)}`); }, [ctx.ready, ctx.user, router, next]);
  return ctx;
}

const TABS = [['overview', 'Dashboard', 'grid'], ['orders', 'My orders', 'box'], ['saved', 'Saved products', 'heart'], ['addresses', 'Addresses', 'pin'], ['enquiries', 'Quote enquiries', 'mail'], ['profile', 'Profile', 'user']] as const;
const tone: Record<string, string> = { Delivered: 'bg-mint text-green-deep', Cancelled: 'bg-chili/10 text-chili' };
const Status = ({ s }: { s: string }) => <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${tone[s] || 'bg-gold/25 text-ink'}`}>{s}</span>;

/** Loads a dashboard list and reloads it when `key` changes. */
function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    setError('');
    send(path).then((d) => current && setData(d)).catch((e) => current && setError(e.message));
    return () => { current = false; };
  }, [path]);
  return { data, setData, error };
}

function Empty({ icon, text, href, action }: { icon: string; text: string; href: string; action: string }) {
  return (
    <div className="py-10 text-center">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-mint text-green"><Icon name={icon} size={28} /></span>
      <p className="mt-3 font-semibold">{text}</p>
      <Link href={href} className="btn btn-solid mt-4">{action}</Link>
    </div>
  );
}

function Overview() {
  const { data, error } = useLoad<any>('/shop/overview');
  if (!data) return <p role="alert">{error || '…'}</p>;
  const stats = [['box', 'Total orders', data.orders], ['truck', 'In progress', data.open], ['check', 'Delivered', data.delivered], ['cart', 'Total spent', inr(data.spent)], ['heart', 'Saved products', data.saved], ['mail', 'Enquiries', data.enquiries]];
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {stats.map(([icon, label, value]) => (
          <li key={label} className="card flex items-center gap-3 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mint text-green"><Icon name={icon} size={20} /></span>
            <div className="min-w-0"><p className="text-xl font-extrabold break-words">{value}</p><p className="text-xs text-muted">{label}</p></div>
          </li>
        ))}
      </ul>
      <section className="card mt-4 p-5">
        <div className="flex items-center justify-between gap-3"><h2 className="h3">Recent orders</h2><Link href="/account?tab=orders" className="link text-sm">View all</Link></div>
        {data.recent.length === 0 ? <Empty icon="box" text="No orders yet" href="/shop" action="Browse the shop" /> : (
          <ul className="mt-2">
            {data.recent.map((o: any) => (
              <li key={o.number} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-3">
                <div className="min-w-0"><Link href={`/account/orders/${o.number}`} className="link">{o.number}</Link><p className="text-sm text-muted">{day(o.createdAt)} · {o.items.map((i: any) => i.name).join(', ')}</p></div>
                <div className="flex items-center gap-3"><Status s={o.status} /><b>{inr(o.total)}</b></div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {[['/shop', 'Shop ingredients', 'cart'], ['/get-quote', 'Get a bulk quote', 'mail'], ['/request-sample', 'Request a sample', 'box']].map(([href, label, icon]) => <li key={href}><Link href={href} className="card flex items-center gap-3 p-4 font-bold"><Icon name={icon} className="text-green" />{label}</Link></li>)}
      </ul>
    </>
  );
}

function Orders({ c }: { c: any }) {
  const t = c.account;
  const router = useRouter();
  const { reload, notify } = useCart();
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const { data, error } = useLoad<any>(`/shop/orders?page=${page}&status=${status}`);

  async function reorder(number: string) {
    try {
      await send(`/shop/orders/${number}/reorder`, 'POST');
      await reload();
      notify('Items added to your cart', { href: '/cart', action: 'View cart' });
      router.push('/cart');
    } catch (e) { notify((e as Error).message, { error: true }); }
  }

  return (
    <section className="card p-5 sm:p-6">
      <h2 className="h3">{t.orders}</h2>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {['', ...STATUSES].map((s) => <button key={s} type="button" aria-pressed={status === s} onClick={() => { setStatus(s); setPage(1); }} className="shrink-0 cursor-pointer rounded-full border border-line px-4 py-1.5 text-sm font-semibold aria-pressed:border-green aria-pressed:bg-green aria-pressed:text-white">{s || t.allStatuses}</button>)}
      </div>
      <p role="alert" className="text-chili">{error}</p>
      {data?.rows.length === 0 && <Empty icon="box" text={t.noOrders} href="/shop" action="Browse the shop" />}
      <ul className="mt-3 space-y-3">
        {data?.rows.map((o: any) => (
          <li key={o._id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p><b>{o.number}</b> <span className="text-sm text-muted">· {day(o.createdAt)}</span></p>
              <Status s={o.status} />
            </div>
            <p className="mt-2 text-sm text-muted">{o.items.map((i: any) => `${i.name} (${i.packLabel}) × ${i.qty}`).join(', ')}</p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <b className="text-lg">{inr(o.total)}</b>
              <div className="flex flex-wrap gap-2">
                <Link href={`/account/orders/${o.number}`} className="btn btn-outline">Details</Link>
                <button type="button" className="btn btn-solid" onClick={() => reorder(o.number)}>Buy again</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {data?.pages > 1 && (
        <div className="mt-4 flex items-center gap-3">
          <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>{c.list.previous}</button>
          <span>{c.list.page} {data.page} / {data.pages}</span>
          <button type="button" className="btn btn-outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>{c.list.next}</button>
        </div>
      )}
    </section>
  );
}

function SavedList() {
  const { saved, toggleSaved, notify } = useCart();
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="h3">Saved products</h2>
      {saved.length === 0 ? <Empty icon="heart" text="Nothing saved yet. Tap the heart on any product." href="/shop" action="Browse the shop" /> : (
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
          {saved.map((p) => (
            <li key={p.id} className="overflow-hidden rounded-xl border border-line">
              <Link href={`/shop/${p.slug}`} className="relative block aspect-square bg-mint">{p.image?.url && <Image src={p.image.url} alt="" fill sizes="240px" className="object-cover" />}</Link>
              <div className="p-3">
                <Link href={`/shop/${p.slug}`} className="font-bold hover:text-green">{p.name}</Link>
                <p className="text-sm">{p.fromPrice ? inr(p.fromPrice) : 'Price on request'}</p>
                <button type="button" className="mt-2 cursor-pointer text-sm font-semibold text-chili" onClick={() => toggleSaved(p.slug).catch((e) => notify(e.message, { error: true }))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Addresses() {
  const { notify } = useCart();
  const { data, setData, error } = useLoad<any[]>('/shop/addresses');
  async function add(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    try {
      setData(await send('/shop/addresses', 'POST', Object.fromEntries(new FormData(form))));
      form.reset();
      notify('Address saved');
    } catch (err) { notify((err as Error).message, { error: true }); }
  }
  async function remove(id: string) {
    try { setData(await send(`/shop/addresses/${id}`, 'DELETE')); notify('Address removed'); }
    catch (err) { notify((err as Error).message, { error: true }); }
  }
  return (
    <div className="space-y-4">
      <section className="card p-5 sm:p-6">
        <h2 className="h3">Saved addresses</h2>
        <p role="alert" className="text-chili">{error}</p>
        {data?.length === 0 && <p className="mt-2 text-muted">No saved address yet. Add one below to use it at checkout.</p>}
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {data?.map((a) => (
            <li key={a._id} className="rounded-xl border border-line p-4">
              <p className="font-bold">{a.label}</p>
              <p className="text-sm break-words text-muted">{a.address}<br />{a.state}</p>
              <button type="button" className="mt-2 cursor-pointer text-sm font-semibold text-chili" onClick={() => remove(a._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>
      <form onSubmit={add} className="card grid gap-3 p-5 sm:grid-cols-2 sm:p-6">
        <h2 className="h3 sm:col-span-2">Add an address</h2>
        <label className="label mb-0">Name (e.g. Warehouse)<input name="label" required maxLength={40} className="field mt-1" /></label>
        <label className="label mb-0">State<select name="state" required defaultValue="" className="field mt-1"><option value="" disabled>Choose state</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="label mb-0 sm:col-span-2">Full address<textarea name="address" required minLength={10} rows={3} className="field mt-1" /></label>
        <button className="btn btn-solid justify-self-start">Save address</button>
      </form>
    </div>
  );
}

function Enquiries() {
  const { data, error } = useLoad<any[]>('/shop/enquiries');
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="h3">Quote enquiries</h2>
      <p className="text-sm text-muted">Enquiries sent with your mobile number.</p>
      <p role="alert" className="text-chili">{error}</p>
      {data?.length === 0 && <Empty icon="mail" text="No enquiries yet" href="/get-quote" action="Get a bulk quote" />}
      <ul className="mt-3 space-y-3">
        {data?.map((l) => (
          <li key={l._id} className="rounded-xl border border-line p-4">
            <div className="flex flex-wrap justify-between gap-2"><p className="font-bold">{l.orderType === 'sample' ? 'R&D sample' : 'Bulk quote'} <span className="text-sm font-normal text-muted">· {day(l.createdAt)}</span></p><Status s={l.status} /></div>
            <p className="mt-1 text-sm text-muted">{l.items.map((i: any) => `${i.productName}, ${i.quantity} ${i.unit}`).join(' · ')}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Profile({ c }: { c: any }) {
  const t = c.account;
  const { user, setUser, notify } = useCart();
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const r = await send('/auth/me', 'PATCH', Object.fromEntries(new FormData(e.currentTarget)));
      setUser(r.user);
      notify(t.saved);
    } catch (err) { notify((err as Error).message, { error: true }); }
  }
  return (
    <form onSubmit={save} className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
      <h2 className="h3 sm:col-span-2">{t.details}</h2>
      <p className="text-muted sm:col-span-2">{t.phone}: <b>{user!.phone}</b> (verified)</p>
      {(['name', 'company', 'email', 'address'] as const).map((k) => (
        <label key={k} className={`label mb-0 ${k === 'address' ? 'sm:col-span-2' : ''}`}>{t[k]}<input name={k} type={k === 'email' ? 'email' : 'text'} defaultValue={user![k]} required={k === 'name'} className="field mt-1" /></label>
      ))}
      <button className="btn btn-solid justify-self-start">{t.save}</button>
    </form>
  );
}

export function Account({ c }: { c: any }) {
  const t = c.account;
  const { user, signOut, notify } = useSignedIn('/account');
  const router = useRouter();
  const wanted = useSearchParams().get('tab');
  const tab = TABS.some(([k]) => k === wanted) ? wanted! : 'overview';

  if (!user) return <p className="py-8">…</p>;
  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="card min-w-0 overflow-hidden lg:sticky lg:top-44">
        <div className="flex items-center gap-3 bg-gradient-to-br from-green to-green-deep p-4 text-white">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-white text-xl font-extrabold text-green-deep uppercase">{(user.name || 'A')[0]}</span>
          <div className="min-w-0"><p className="truncate font-bold">{user.name || 'Welcome'}</p><p className="text-sm text-white/80">{user.phone}</p></div>
        </div>
        <nav aria-label={t.title} className="flex gap-1 overflow-x-auto p-2 lg:block">
          {TABS.map(([k, label, icon]) => <Link key={k} href={`/account?tab=${k}`} scroll={false} aria-current={tab === k ? 'page' : undefined} className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap hover:bg-mint aria-[current=page]:bg-green aria-[current=page]:text-white"><Icon name={icon} size={18} />{label}</Link>)}
          <button type="button" className="flex shrink-0 cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold whitespace-nowrap text-chili lg:w-full" onClick={async () => { await signOut(); notify('You have signed out'); router.push('/shop'); }}><Icon name="out" size={18} />{t.signOut}</button>
        </nav>
      </aside>
      <div className="min-w-0">
        {tab === 'overview' && <Overview />}
        {tab === 'orders' && <Orders c={c} />}
        {tab === 'saved' && <SavedList />}
        {tab === 'addresses' && <Addresses />}
        {tab === 'enquiries' && <Enquiries />}
        {tab === 'profile' && <Profile c={c} />}
      </div>
    </div>
  );
}

export function OrderView({ number, c, placed }: { number: string; c: any; placed: boolean }) {
  const t = c.account;
  const { user } = useSignedIn(`/account/orders/${number}`);
  const [order, setOrder] = useState<any>(null);
  const [error, setError] = useState('');
  const signed = !!user;
  const [version, setVersion] = useState(0);
  useEffect(() => { if (signed) send(`/shop/orders/${number}`).then(setOrder).catch((e) => setError(e.message)); }, [signed, number, version]);

  async function cancel() {
    if (!window.confirm('Cancel this order?')) return;
    setError('');
    try {
      await send(`/shop/orders/${number}/cancel`, 'POST');
      setVersion((v) => v + 1);
    } catch (e) { setError((e as Error).message); }
  }

  async function payNow() {
    setError('');
    try {
      const { pay } = await send(`/shop/orders/${number}/pay`, 'POST');
      const result = pay && (await openCheckout(pay));
      if (result) await send(`/shop/orders/${number}/verify`, 'POST', result);
      setVersion((v) => v + 1);
    } catch (e) { setError((e as Error).message); }
  }

  if (!order) return <p className="py-8" role="alert">{error || '…'}</p>;
  return (
    <div className="card mx-auto max-w-3xl p-5 sm:p-8">
      {placed && (order.paymentMethod !== 'razorpay' || order.paymentStatus === 'paid') && <p className="mt-4 border-l-4 border-green bg-tint p-4 font-semibold">{t.placed}</p>}
      <h1 className="h2 mt-6">{t.order} {order.number}</h1>
      <p className="mt-2 text-muted">{day(order.createdAt)} · <Status s={order.status} /></p>
      {order.status !== 'Cancelled' && (
        <ol className="mt-5 grid grid-cols-5 gap-1 text-center text-[0.6875rem] font-bold sm:text-xs">
          {STATUSES.slice(0, 5).map((s, n) => {
            const done = n <= STATUSES.indexOf(order.status);
            return <li key={s} className={done ? 'text-green-deep' : 'text-muted'}><span className={`mb-1 block h-1.5 rounded-full ${done ? 'bg-green' : 'bg-line'}`} />{s}</li>;
          })}
        </ol>
      )}
      <table className="sheet mt-6"><tbody>
        {order.items.map((i: any) => (
          <tr key={i.pack}><th scope="row">{i.name}<span className="block text-sm font-normal text-muted">{i.packLabel}</span></th><td>{i.qty} × {inr(i.price)}</td><td className="pr-0! text-right">{inr(i.total)}</td></tr>
        ))}
        {order.discount > 0 && <tr><td colSpan={2}>{c.cart.discount}</td><td className="pr-0! text-right">−{inr(order.discount)}</td></tr>}
        <tr><td colSpan={2}>{c.cart.tax}</td><td className="pr-0! text-right">{inr(order.tax)}</td></tr>
        <tr><th scope="row" colSpan={2}>{c.cart.total}</th><td className="pr-0! text-right font-semibold">{inr(order.total)}</td></tr>
      </tbody></table>
      {order.address && <p className="mt-4">{order.address}</p>}
      {order.paymentStatus === 'paid' && <p className="mt-4 font-semibold text-green">{c.cart.paid}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {order.paymentMethod === 'razorpay' && order.paymentStatus === 'unpaid' && order.status !== 'Cancelled' && <button type="button" className="btn btn-solid" onClick={payNow}>{c.cart.payNow}</button>}
        {order.invoice && <a href={`/api/shop/orders/${number}/invoice`} className="btn btn-outline">{c.cart.invoice}</a>}
      </div>
      {order.status === 'Placed' && order.paymentStatus === 'unpaid' && <button type="button" className="mt-4 cursor-pointer font-semibold text-chili underline" onClick={cancel}>Cancel order</button>}
      <p role="alert" className="mt-2 text-chili">{error}</p>
      <p className="mt-6"><Link href="/account?tab=orders" className="link">{t.orders}</Link></p>
    </div>
  );
}
