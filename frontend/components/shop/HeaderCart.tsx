'use client';
import Link from 'next/link';
import { inr } from '@/lib/types';
import { Icon } from '../Icon';
import { useCart } from './CartProvider';

const item = 'relative flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full px-1 hover:text-green';
const badge = 'absolute -top-0.5 left-6 min-w-5 rounded-full bg-green px-1 text-center text-xs font-bold text-white';

export function HeaderCart({ t }: { t: any }) {
  const { user, count, cart, saved } = useCart();
  return (
    <>
      <Link href={user ? '/account' : '/login'} aria-label={user ? t.account : t.signIn} className={`${item} max-sm:hidden`}>
        <Icon name="user" />
        <span className="hidden text-left text-xs leading-tight lg:block">{user ? 'Hello,' : t.signIn}<span className="block max-w-24 truncate text-sm font-bold">{user ? user.name || user.phone : 'Register'}</span></span>
      </Link>
      <Link href={user ? '/account?tab=saved' : '/login'} aria-label={`Saved: ${saved.length}`} className={`${item} max-sm:hidden`}>
        <Icon name="heart" />
        {saved.length > 0 && <span className={badge}>{saved.length}</span>}
      </Link>
      <Link href="/cart" aria-label={`${t.cart}: ${count}`} className={item}>
        <Icon name="cart" />
        <span className={badge}>{count}</span>
        <span className="hidden text-left text-xs leading-tight lg:block">{t.cart}<span className="block text-sm font-bold">{inr(cart.total)}</span></span>
      </Link>
    </>
  );
}
