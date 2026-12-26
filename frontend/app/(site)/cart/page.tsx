import type { Metadata } from 'next';
import { CartPage } from '@/components/shop/CartPage';
import { PageHero } from '@/components/PageHero';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Cart', robots: { index: false } };

export default async function Cart() {
  const { content: c } = await getPage('shop');
  return (
    <>
      <PageHero crumbs={[{ name: c.cart.title, href: '/cart' }]} title={c.cart.title} intro="Review your selected packs, adjust quantities, and proceed to secure checkout." />
      <div className="bg-cream py-10 pb-24">
        <div className="wrap">
          <div className="card p-5 sm:p-8">
            <CartPage c={c} />
          </div>
        </div>
      </div>
    </>
  );
}
