import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Photo } from '@/components/Photo';
import { bootstrap, getPage } from '@/lib/api';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('about', '/about');

export default async function About() {
  const [{ content: c }, { site }] = await Promise.all([getPage('about'), bootstrap()]);
  return (
    <>
      <PageHero crumbs={[{ name: site.nav.about, href: '/about' }]} title={c.headline} />
      <div className="wrap grid items-center gap-10 py-12 pb-20 lg:grid-cols-2">
        <Photo image={c.image} priority sizes="(min-width: 1024px) 50vw, 100vw" creditLabel={site.labels?.photo} className="h-80 lg:h-[30rem] [&>div]:rounded-2xl [&>div]:shadow-lg" />
        <div className="space-y-5">
          <div className="rule-gold" />
          {c.paragraphs.map((p: string) => <p key={p}>{p}</p>)}
          <p className="flex flex-wrap gap-3 pt-3">
            <Link href="/contact" className="btn btn-solid">{site.footer?.contactTitle}</Link>
            <Link href="/food-ingredients" className="btn btn-outline">{site.nav.ingredients}</Link>
          </p>
        </div>
      </div>
    </>
  );
}
