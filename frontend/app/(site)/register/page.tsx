import type { Metadata } from 'next';
import { AuthScreen, safeNext } from '@/components/shop/AuthScreen';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Register', robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ content: c }, { next }] = await Promise.all([getPage('shop'), searchParams]);
  return <AuthScreen t={c.login} next={safeNext(next)} register />;
}
