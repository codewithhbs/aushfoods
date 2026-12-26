import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { bootstrap, getPage, must, slug } from '@/lib/api';
import { meta } from '@/lib/seo';
import { productPath, type Industry } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

const load = async (params: Props['params']) => must<Industry>(`/industries/${slug((await params).slug)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i = await load(params);
  return meta(`/industries/${i.slug}`, i.seo, { title: i.name, description: i.details, image: i.image?.url });
}

export default async function IndustryPage({ params }: Props) {
  const [i, { content: c }, { site }] = await Promise.all([load(params), getPage('industries'), bootstrap()]);
  const l = site.labels || {};
  return (
    <>
      <PageHero crumbs={[{ name: site.nav.industries, href: '/industries' }, { name: i.name, href: `/industries/${i.slug}` }]} title={i.name} intro={[i.tagline, i.details].filter(Boolean).join(' ')} image={i.image} creditLabel={l.photo}>
        <Link href="/get-quote" className="btn btn-solid">{l.getQuote}</Link>
        <Link href="/request-sample" className="btn btn-outline">{l.requestSample}</Link>
      </PageHero>
      {(i.keyPitch || i.altTagline) && (
        <section className="wrap pt-10">
          <div className="grid gap-4 rounded-2xl border border-line bg-cream p-7 lg:grid-cols-12 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-ink lg:col-span-6">{i.altTagline}</h2>
            <p className="text-base leading-relaxed text-muted lg:col-span-5 lg:col-start-8">{i.keyPitch}</p>
          </div>
        </section>
      )}
      <div className="wrap grid items-start gap-6 py-10 pb-20 lg:grid-cols-2">
        {!!i.categories?.length && (
          <section className="card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-ink mb-4">{c.categoriesTitle}</h2>
            <ul className="border-t border-line">
              {i.categories.filter((x) => x.pillar).map((x) => (
                <li key={x.slug} className="border-b border-line">
                  <Link href={`/food-ingredients/${x.pillar.slug}/${x.slug}`} className="flex items-center justify-between py-3.5 font-bold text-ink hover:text-green">
                    <span>{x.name}</span>
                    <span aria-hidden="true" className="text-green">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {!!i.products?.length && (
          <section className="card p-6 sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-ink mb-4">{c.productsTitle}</h2>
            <ul className="border-t border-line">
              {i.products.filter((p) => p.category?.pillar).map((p) => (
                <li key={p.slug} className="border-b border-line">
                  <Link href={productPath(p)} className="flex items-center justify-between py-3.5 font-semibold text-ink hover:text-green">
                    <span>{p.name}</span>
                    <span aria-hidden="true" className="text-muted">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
