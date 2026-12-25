import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/PageHero';
import { Account } from '@/components/shop/Account';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Your account', robots: { index: false } };

export default async function Page() {
  const { content: c } = await getPage('shop');
  return <><PageHero crumbs={[{ name: c.account.title, href: '/account' }]} title={c.account.title} /><div className="wrap pb-24"><Suspense><Account c={c} /></Suspense></div></>;
}
