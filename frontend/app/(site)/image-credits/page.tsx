import Image from 'next/image';
import { PageHero } from '@/components/PageHero';
import { get } from '@/lib/api';

export const metadata = { title: 'Image credits', robots: { index: false } };

export default async function Page() {
  const list = (await get<{ url: string; alt: string; credit: string; creditUrl: string }[]>('/credits')) || [];
  return (
    <>
      <PageHero crumbs={[{ name: 'Image credits', href: '/image-credits' }]} title="Image credits" intro="Some photographs on this site are used under open licences. Their authors are listed here." />
      <ul className="wrap my-8 mb-24 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => (
          <li key={i.url} className="card flex items-center gap-3 p-3 text-sm">
            <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-mint"><Image src={i.url} alt={i.alt} fill sizes="64px" className="object-cover" /></span>
            <span className="min-w-0 break-words">{i.creditUrl ? <a href={i.creditUrl} className="link" rel="noopener nofollow" target="_blank">{i.credit}</a> : i.credit}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
