import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Tile } from '@/components/Tile';
import { bootstrap, getPage, must, slug } from '@/lib/api';
import { meta } from '@/lib/seo';
import type { Pillar } from '@/lib/types';

type Props = { params: Promise<{ pillar: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

const load = async (params: Props['params']) => must<Pillar>(`/pillars/${slug((await params).pillar)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  return meta(`/food-ingredients/${p.slug}`, p.seo, { title: p.name, description: p.summary, image: p.image?.url });
}

export default async function PillarPage({ params }: Props) {
  const [p, { site }, overview] = await Promise.all([load(params), bootstrap(), getPage('food-ingredients')]);
  const l = site.labels || {};
  return (
    <>
      <PageHero crumbs={[{ name: overview.content.headline, href: '/food-ingredients' }, { name: p.name, href: `/food-ingredients/${p.slug}` }]} title={p.name} intro={p.intro || p.summary} image={p.image} creditLabel={l.photo}>
        <Link href="/get-quote" className="btn btn-solid">{l.getQuote}</Link>
      </PageHero>
      <section className="wrap py-10 pb-20">
        <h2 className="h3">{l.categories}</h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {p.categories.map((c) => <li key={c.slug}><Tile href={`/food-ingredients/${p.slug}/${c.slug}`} title={c.name} text={c.summary} image={c.image?.url ? c.image : p.image} /></li>)}
        </ul>
      </section>
    </>
  );
}
