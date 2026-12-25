import type { Metadata } from 'next';
import { CartPage } from '@/components/shop/CartPage';
import { PageHero } from '@/components/PageHero';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Cart', robots: { index: false } };

export default async function Cart() {
  const { content: c } = await getPage('shop');
  return <><PageHero crumbs={[{ name: c.cart.title, href: '/cart' }]} title={c.cart.title} /><div className="wrap pb-24"><CartPage c={c} /></div></>;
}
