import type { Metadata } from 'next';
import Link from 'next/link';
import { inr } from '@/lib/types';
import { permanentRedirect } from 'next/navigation';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { JsonLd } from '@/components/JsonLd';
import { Markdown } from '@/components/Markdown';
import { Photo } from '@/components/Photo';
import { bootstrap, getPage, must, slug } from '@/lib/api';
import { abs, meta } from '@/lib/seo';
import { productPath, type Product } from '@/lib/types';

type Props = { params: Promise<{ pillar: string; category: string; product: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

async function load(params: Props['params']) {
  const p = await params;
  const product = await must<Product>(`/products/${slug(p.product)}`);
  const path = productPath(product);
  if (path !== `/food-ingredients/${p.pillar}/${p.category}/${p.product}`) permanentRedirect(path);
  return { product, path };
}

const describe = (p: Product) =>
  p.shortDescription || `${p.name} from India, in ${p.category.name}. Request a quote with specification and COA details.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product: p, path } = await load(params);
  return meta(path, p.seo, { title: p.name, description: describe(p), image: p.images[0]?.url });
}

export default async function ProductPage({ params }: Props) {
  const [{ product: p, path }, { site }, overview] = await Promise.all([load(params), bootstrap(), getPage('food-ingredients')]);
  const l = site.labels || {};
  const { category: c } = p;
  const rows = [
    [l.form, p.form], [l.mesh, p.mesh], [l.purity, p.purity], [l.moisture, p.moisture], [l.keySpec, p.keySpec],
    [l.certifications, p.certifications?.join(', ')], [l.packaging, p.packaging],
  ];
  const images = p.images.filter((i) => i.url);

  return (
    <>
      <Breadcrumbs items={[{ name: overview.content.headline, href: '/food-ingredients' }, { name: c.pillar.name, href: `/food-ingredients/${c.pillar.slug}` }, { name: c.name, href: `/food-ingredients/${c.pillar.slug}/${c.slug}` }, { name: p.name, href: path }]} />
      <div className="wrap grid items-start gap-6 py-6 lg:grid-cols-12">
        <div className="card p-5 sm:p-7 lg:col-span-5">
          <h1 className="page-title">{p.name}</h1>
          <p className="mt-2"><Link href={`/food-ingredients/${c.pillar.slug}/${c.slug}`} className="link">{c.name}</Link></p>
          {p.shortDescription && <p className="lead mt-4">{p.shortDescription}</p>}
          {p.fromPrice ? <p className="mt-5 text-3xl font-extrabold">{inr(p.fromPrice)}</p> : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {p.fromPrice ? <Link href={`/shop/${p.slug}`} className="btn btn-solid">{l.buy || 'Buy now'}</Link> : null}
            <Link href={`/get-quote?product=${p.slug}`} className={`btn ${p.fromPrice ? 'btn-outline' : 'btn-solid'}`}>{l.getQuote}</Link>
            <Link href={`/request-sample?product=${p.slug}`} className="btn btn-outline">{l.requestSample}</Link>
          </div>
          {images.length > 0 && (
            <div className="mt-8 grid grid-cols-2 gap-3">
              {images.map((img, n) => <Photo key={img.url} image={img} alt={p.name} priority={n === 0} sizes="(min-width: 1024px) 40vw, 100vw" creditLabel={l.photo} className={n === 0 ? 'col-span-2 h-56 sm:h-80' : 'h-32 sm:h-40'} />)}
            </div>
          )}
        </div>
        <section className="card overflow-hidden p-5 sm:p-7 lg:col-span-7" aria-labelledby="spec">
          <h2 id="spec" className="h3 mb-4">{l.specification}</h2>
          <div className="overflow-x-auto">
            <table className="sheet">
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row" className="w-2/5">{label}</th>
                    <td className="break-words">{value || <span className="text-muted">{l.onRequest}</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="wrap grid items-start gap-6 pb-20 lg:grid-cols-12">
        {p.description && (
          <section className="card p-5 sm:p-7 lg:col-span-7">
            <h2 className="h3 mb-4">{l.description}</h2>
            <Markdown source={p.description} />
          </section>
        )}
        {!!p.industries?.length && (
          <section className="card p-5 lg:col-span-5">
            <h2 className="h3 mb-3">{l.applications}</h2>
            <ul className="border-t border-line">
              {p.industries.map((i) => <li key={i.slug} className="border-b border-line"><Link href={`/industries/${i.slug}`} className="block py-3 hover:text-green hover:underline">{i.name}</Link></li>)}
            </ul>
          </section>
        )}
        {!!p.related?.length && (
          <section className="card p-5 lg:col-span-5">
            <h2 className="h3 mb-3">{l.related}</h2>
            <ul className="border-t border-line">
              {p.related.filter((r) => r.category?.pillar).map((r) => <li key={r.slug} className="border-b border-line"><Link href={productPath(r)} className="block py-3 hover:text-green hover:underline">{r.name}</Link></li>)}
            </ul>
          </section>
        )}
      </div>

      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: describe(p), url: abs(path), category: c.name, image: images.length ? images.map((i) => abs(i.url!)) : undefined, brand: { '@type': 'Brand', name: 'Aushfoods' }, countryOfOrigin: 'IN' }} />
    </>
  );
}
