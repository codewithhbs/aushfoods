import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Tile } from '@/components/Tile';
import { bootstrap, getPage } from '@/lib/api';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('food-ingredients', '/food-ingredients');

export default async function Overview() {
  const [{ pillars, site }, { content: c }] = await Promise.all([bootstrap(), getPage('food-ingredients')]);
  return (
    <>
      <PageHero crumbs={[{ name: c.headline, href: '/food-ingredients' }]} title={c.headline} intro={c.intro}>
        <Link href="/get-quote" className="btn btn-solid">{site.labels?.getQuote}</Link>
        <Link href="/shop" className="btn btn-outline">{site.nav.shop}</Link>
      </PageHero>
      <div className="wrap py-10 pb-20">
        {pillars.map((p) => (
          <section key={p.slug} className="mb-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="h3"><Link href={`/food-ingredients/${p.slug}`} className="hover:text-green">{p.name}</Link></h2>
              <Link href={`/food-ingredients/${p.slug}`} className="link">{p.shortName || p.name}</Link>
            </div>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {p.categories.map((cat) => <li key={cat.slug}><Tile href={`/food-ingredients/${p.slug}/${cat.slug}`} title={cat.name} text={cat.summary} image={cat.image?.url ? cat.image : p.image} /></li>)}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
