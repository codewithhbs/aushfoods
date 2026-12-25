import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { OrderView } from '@/components/shop/Account';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Order', robots: { index: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ number: string }>; searchParams: Promise<{ placed?: string }> }) {
  const [{ number }, { placed }, { content: c }] = await Promise.all([params, searchParams, getPage('shop')]);
  if (!/^AF-\d+$/.test(number)) notFound();
  return <div className="wrap py-6 pb-24"><OrderView number={number} c={c} placed={placed === '1'} /></div>;
}
