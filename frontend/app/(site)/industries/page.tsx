import { PageHero } from '@/components/PageHero';
import { Tile } from '@/components/Tile';
import { bootstrap, getPage, must } from '@/lib/api';
import { pageMeta } from '@/lib/seo';
import type { Industry } from '@/lib/types';

export const generateMetadata = () => pageMeta('industries', '/industries');

export default async function Industries() {
  const [list, { content: c }, { site }] = await Promise.all([must<Industry[]>('/industries'), getPage('industries'), bootstrap()]);
  return (
    <>
      <PageHero crumbs={[{ name: site.nav.industries, href: '/industries' }]} title={c.headline} intro={c.intro} />
      <ul className="wrap grid gap-5 py-10 pb-20 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((i) => <li key={i.slug}><Tile href={`/industries/${i.slug}`} title={i.name} meta={i.tagline} text={i.details} image={i.image} /></li>)}
      </ul>
    </>
  );
}
