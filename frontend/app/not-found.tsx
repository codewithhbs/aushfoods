import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteShell } from '@/components/SiteShell';
import { getPage } from '@/lib/api';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default async function NotFound() {
  const { content: c } = await getPage('notfound');
  return (
    <SiteShell>
      <div className="wrap py-24">
        <h1 className="h1">{c.headline}</h1>
        <p className="lead mt-4">{c.text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-solid">{c.home}</Link>
          <Link href="/food-ingredients" className="btn btn-outline">{c.catalog}</Link>
        </div>
      </div>
    </SiteShell>
  );
}
