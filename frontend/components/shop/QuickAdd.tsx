'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { ShopPack } from '@/lib/types';
import { Icon } from '../Icon';
import { useCart } from './CartProvider';

/** "Add to cart" on a product card. Products with several variants open their page to choose. */
export function QuickAdd({ packs, href, name, t }: { packs: ShopPack[]; href: string; name: string; t: any }) {
  const { add, ready } = useCart();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const open = packs.filter((p) => p.stock === null || p.stock > 0);
  const cls = 'btn mt-3 w-full px-2! text-sm';

  if (!open.length) return <span className={`${cls} border-line! text-muted`}>{t.outOfStock}</span>;
  if (packs.length > 1) return <Link href={href} className={`${cls} btn-outline`}>{t.choose || 'Choose options'}<span className="sr-only">: {name}</span></Link>;
  return (
    <button type="button" className={`${cls} btn-solid`} disabled={!ready || state === 'busy'}
      onClick={async () => {
        setState('busy');
        try { await add(open[0].id, 1); setState('done'); } catch { setState('error'); }
      }}>
      <Icon name="cart" size={16} />
      <span aria-live="polite">{state === 'done' ? t.added : state === 'error' ? t.retry || 'Try again' : t.add}</span>
      <span className="sr-only">: {name}</span>
    </button>
  );
}
