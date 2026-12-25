'use client';
import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CartView, Customer } from '@/lib/types';
import { Icon } from '../Icon';

export async function send<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.fields ? Object.values(data.fields).join('. ') : data.error || 'Something went wrong. Please try again.'), { status: res.status });
  return data as T;
}

type Local = { packId: string; qty: number }[];
const KEY = 'aush_cart';
const EMPTY: CartView = { items: [], subtotal: 0, discount: 0, tax: 0, total: 0 };

const readLocal = (): Local => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x?.packId === 'string' && x.qty > 0) : [];
  } catch {
    return [];
  }
};
const writeLocal = (v: Local) => {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage blocked: cart lasts for this page only */ }
};

interface Ctx {
  ready: boolean;
  user: Customer | null;
  cart: CartView;
  count: number;
  error: string;
  setQty(packId: string, qty: number): Promise<void>;
  add(packId: string, qty: number): Promise<void>;
  signedIn(user: Customer): Promise<void>;
  signOut(): Promise<void>;
  reload(): Promise<void>;
  setUser(u: Customer): void;
  notify(text: string, opts?: { error?: boolean; href?: string; action?: string }): void;
  saved: Saved[];
  toggleSaved(slug: string): Promise<boolean>;
}

export interface Saved { id: string; name: string; slug: string; image: { url?: string } | null; fromPrice?: number }
interface Toast { id: number; text: string; error?: boolean; href?: string; action?: string }

const CartContext = createContext<Ctx | null>(null);
export const useCart = () => useContext(CartContext)!;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<Customer | null>(null);
  const [cart, setCart] = useState<CartView>(EMPTY);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [saved, setSaved] = useState<Saved[]>([]);
  const dismiss = (id: number) => setToasts((t) => t.filter((x) => x.id !== id));
  const notify = useCallback((text: string, opts: Omit<Toast, 'id' | 'text'> = {}) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, ...opts }]);
    setTimeout(() => dismiss(id), 4500);
  }, []);

  const load = useCallback(async () => {
    try {
      const { user: u } = await send<{ user: Customer | null }>('/auth/me');
      setUser(u);
      if (u) {
        setCart(await send<CartView>('/shop/cart'));
        send<Saved[]>('/shop/wishlist').then(setSaved).catch(() => {});
      } else {
        const items = readLocal();
        setCart(items.length ? await send<CartView>('/shop/quote', 'POST', { items }) : EMPTY);
      }
      setError('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const setQty = useCallback(async (packId: string, qty: number) => {
    const n = Math.max(0, Math.min(10000, Math.floor(qty) || 0));
    if (user) {
      try {
        setCart(await send<CartView>('/shop/cart', 'PUT', { packId, qty: n }));
      } catch (e) {
        if ((e as { status?: number }).status === 401) await load();
        throw e;
      }
    } else {
      const items = readLocal().filter((x) => x.packId !== packId);
      const old = readLocal().findIndex((x) => x.packId === packId);
      if (n) items.splice(old < 0 ? items.length : old, 0, { packId, qty: n });
      writeLocal(items.slice(0, 50));
      setCart(items.length ? await send<CartView>('/shop/quote', 'POST', { items: items.slice(0, 50) }) : EMPTY);
    }
  }, [user, load]);

  const value: Ctx = {
    ready,
    user,
    cart,
    error,
    count: cart.items.reduce((s, i) => s + i.qty, 0),
    setQty,
    async add(packId, qty) {
      try {
        await setQty(packId, (cart.items.find((i) => i.packId === packId)?.qty || 0) + qty);
      } catch (e) {
        notify((e as Error).message, { error: true });
        throw e;
      }
      notify('Added to your cart', { href: '/cart', action: 'View cart' });
    },
    notify,
    saved,
    async toggleSaved(slug) {
      const on = !saved.some((s) => s.slug === slug);
      setSaved(await send<Saved[]>('/shop/wishlist', 'PUT', { slug, on }));
      notify(on ? 'Saved to your list' : 'Removed from your list', on ? { href: '/account?tab=saved', action: 'View' } : {});
      return on;
    },
    async signedIn(u) {
      const items = readLocal();
      setCart(items.length ? await send<CartView>('/shop/cart/merge', 'POST', { items }) : await send<CartView>('/shop/cart'));
      writeLocal([]);
      setUser(u);
      send<Saved[]>('/shop/wishlist').then(setSaved).catch(() => {});
    },
    async signOut() {
      await send('/auth/logout', 'POST');
      setUser(null);
      setCart(EMPTY);
      setSaved([]);
    },
    reload: load,
    setUser,
  };
  return (
    <CartContext.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-3 top-3 z-50 flex flex-col items-end gap-2 sm:left-auto sm:w-96">
        {toasts.map((t) => (
          <div key={t.id} role={t.error ? 'alert' : 'status'} className={`rise pointer-events-auto flex w-full items-center gap-3 rounded-xl border bg-white p-3 shadow-xl ${t.error ? 'border-chili' : 'border-green'}`}>
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full text-white ${t.error ? 'bg-chili' : 'bg-green'}`}><Icon name={t.error ? 'close' : 'check'} size={18} /></span>
            <p className="min-w-0 flex-1 text-sm font-semibold">{t.text}</p>
            {t.href && <Link href={t.href} onClick={() => dismiss(t.id)} className="link shrink-0 text-sm">{t.action}</Link>}
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="shrink-0 cursor-pointer text-muted"><Icon name="close" size={16} /></button>
          </div>
        ))}
      </div>
    </CartContext.Provider>
  );
}
