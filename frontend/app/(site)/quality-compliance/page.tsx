import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Icon } from '@/components/Icon';
import { bootstrap, getPage } from '@/lib/api';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('quality', '/quality-compliance');

export default async function Quality() {
  const [{ content: c }, { site }] = await Promise.all([getPage('quality'), bootstrap()]);
  return (
    <>
      <PageHero crumbs={[{ name: site.nav.quality, href: '/quality-compliance' }]} title={c.headline} intro={c.intro} image={c.image} creditLabel={site.labels?.photo}>
        <Link href="/get-quote" className="btn btn-solid">{site.labels?.getQuote}</Link>
      </PageHero>
      <section className="wrap py-12 pb-20">
        <h2 className="h2">{c.protocolTitle}</h2>
        <ol className="mt-8 grid gap-5 md:grid-cols-2">
          {c.items.map((q: any, n: number) => (
            <li key={q.title} className="card flex gap-4 p-6">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-mint text-green"><Icon name={['shield', 'leaf', 'search', 'truck'][n % 4]} size={24} /></span>
              <div><h3 className="font-sans text-lg font-bold">{q.title}</h3><p className="mt-2 text-[0.9375rem] text-muted">{q.text}</p></div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
