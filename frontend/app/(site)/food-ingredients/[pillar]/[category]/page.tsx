import type { Metadata } from 'next';
import { permanentRedirect } from 'next/navigation';
import { PageHero } from '@/components/PageHero';
import { ProductTable } from '@/components/ProductTable';
import { bootstrap, getPage, must, slug } from '@/lib/api';
import { meta } from '@/lib/seo';
import type { Category, Product } from '@/lib/types';

type Props = { params: Promise<{ pillar: string; category: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

async function load(params: Props['params']) {
  const p = await params;
  const c = await must<Category & { products: Product[] }>(`/categories/${slug(p.category)}`);
  if (c.pillar.slug !== p.pillar) permanentRedirect(`/food-ingredients/${c.pillar.slug}/${c.slug}`);
  return { c, path: `/food-ingredients/${c.pillar.slug}/${c.slug}` };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { c, path } = await load(params);
  return meta(path, c.seo, { title: c.name, description: c.summary || `${c.name}: ${c.products.slice(0, 6).map((p) => p.name).join(', ')}.`, image: c.image?.url });
}

export default async function CategoryPage({ params }: Props) {
  const [{ c, path }, { site }, overview] = await Promise.all([load(params), bootstrap(), getPage('food-ingredients')]);
  const l = site.labels || {};
  return (
    <>
      <PageHero crumbs={[{ name: overview.content.headline, href: '/food-ingredients' }, { name: c.pillar.name, href: `/food-ingredients/${c.pillar.slug}` }, { name: c.name, href: path }]} title={c.name} intro={c.summary} image={c.image} creditLabel={l.photo} />
      <section className="wrap py-10 pb-20" aria-label={l.products}>
        <ProductTable labels={l} rows={c.products.map((p) => ({ slug: p.slug, name: p.name, href: `${path}/${p.slug}`, form: p.form, price: p.fromPrice, keySpec: p.keySpec, summary: p.shortDescription, image: p.images?.[0]?.url ? p.images[0] : c.image?.url ? c.image : c.pillar.image }))} />
      </section>
    </>
  );
}
