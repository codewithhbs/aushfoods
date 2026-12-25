import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Markdown } from '@/components/Markdown';
import { AddToCart } from '@/components/shop/AddToCart';
import { Gallery } from '@/components/shop/Gallery';
import { ProductCard } from '@/components/shop/ProductCard';
import { WishButton } from '@/components/shop/WishButton';
import { bootstrap, fresh, get, getPage, slug } from '@/lib/api';
import { abs, meta } from '@/lib/seo';

type Props = { params: Promise<{ slug: string }> };
const load = async (params: Props['params']) => fresh<any>(`/shop/${slug((await params).slug)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  return meta(`/shop/${p.slug}`, p.seo, { title: `Buy ${p.name}`, description: p.shortDescription, image: p.images[0]?.url });
}

const PROMISES = [['shield', 'Batch COA with every shipment'], ['box', 'Food-grade export packing'], ['truck', 'FOB, CIF and air cargo'], ['leaf', '100g – 500g lab samples']];

export default async function ShopProduct({ params }: Props) {
  const [p, { content: c }, { site, settings }, faqs] = await Promise.all([load(params), getPage('shop'), bootstrap(), get<{ _id: string; question: string; answer: string }[]>('/faqs')]);
  const l = site.labels || {};
  const full = `/food-ingredients/${p.category.pillar.slug}/${p.category.slug}/${p.slug}`;
  const images = (p.images || []).filter((i: any) => i.url);
  const rows = [
    ['Category', p.category.name], [l.form, p.form], [l.mesh, p.mesh], [l.purity, p.purity], [l.moisture, p.moisture], [l.keySpec, p.keySpec],
    [l.packaging, p.packaging], ['HSN code', p.hsn], ['Variants', p.packs.map((k: any) => k.label).join(', ')],
  ].filter(([, v]) => v);
  const sections = [
    p.description && ['description', l.description], ['specification', l.specification || 'Specification'], ['applications', l.applications || 'Applications'],
    ['shipping', 'Packing & delivery'], faqs?.length && ['faq', 'Questions'],
  ].filter(Boolean) as [string, string][];
  const box = 'card scroll-mt-44 p-5 sm:p-7';
  const wa = (settings.whatsapp || '').replace(/\D/g, '');

  return (
    <>
      <Breadcrumbs items={[{ name: c.headline, href: '/shop' }, { name: p.category.pillar.shortName || p.category.pillar.name, href: `/shop?pillar=${p.category.pillar.slug}` }, { name: p.name, href: `/shop/${p.slug}` }]} />
      <div className="wrap py-5 pb-24">
        <div className="grid items-start gap-8 lg:grid-cols-2">
          <div className="lg:sticky lg:top-44"><Gallery images={images} name={p.name} /></div>
          <div className="min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-block rounded-full bg-mint px-3 py-1 text-xs font-bold text-green-deep">{p.category.name}</p>
                <h1 className="page-title mt-3">{p.name}</h1>
              </div>
              <WishButton slug={p.slug} name={p.name} />
            </div>
            <p className={`mt-2 flex items-center gap-2 text-sm font-bold ${p.inStock ? 'text-green' : 'text-chili'}`}><Icon name={p.inStock ? 'check' : 'close'} size={16} />{p.inStock ? 'In stock' : c.list.outOfStock}</p>
            {p.shortDescription && <p className="lead mt-3">{p.shortDescription}</p>}
            <AddToCart packs={p.packs} optionNames={p.optionNames} t={{ ...c.product, outOfStock: c.list.outOfStock }} />
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={`/get-quote?product=${p.slug}`} className="link">{c.product.bulk}</Link>
              <Link href={`/request-sample?product=${p.slug}`} className="link">{l.requestSample}</Link>
              {wa && <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello, I want to know about ${p.name}.`)}`} target="_blank" rel="noopener" className="link">WhatsApp us</a>}
            </div>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {PROMISES.map(([icon, text]) => <li key={text} className="flex items-center gap-3 rounded-xl bg-mint p-3 text-sm font-semibold"><Icon name={icon} size={22} className="text-green" />{text}</li>)}
            </ul>
            {!!p.certifications?.length && (
              <p className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold">{l.certifications}:</span>
                {p.certifications.map((x: string) => <span key={x} className="rounded-full border border-green px-3 py-1 font-semibold text-green-deep">{x}</span>)}
              </p>
            )}
          </div>
        </div>

        <nav aria-label="Product details" className="mt-10 flex gap-2 overflow-x-auto border-b border-line">
          {sections.map(([id, label]) => <a key={id} href={`#${id}`} className="shrink-0 border-b-2 border-transparent px-4 py-3 text-sm font-bold hover:border-green hover:text-green">{label}</a>)}
        </nav>

        <div className="mt-6 space-y-6">
          {p.description && <section id="description" className={box}><h2 className="h3 mb-4">{l.description}</h2><Markdown source={p.description} /></section>}
          <section id="specification" className={box}>
            <h2 className="h3 mb-4">{l.specification || 'Specification'}</h2>
            <table className="sheet"><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row" className="w-2/5">{k}</th><td>{v}</td></tr>)}</tbody></table>
            <p className="mt-4"><Link href={full} className="link">{c.product.specs}</Link></p>
          </section>
          <section id="applications" className={box}>
            <h2 className="h3">{l.applications || 'Applications'}</h2>
            {p.industries.length ? (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {p.industries.map((i: any) => (
                  <li key={i.slug}><Link href={`/industries/${i.slug}`} className="block h-full rounded-xl border border-line p-4 hover:border-green"><span className="font-bold">{i.name}</span><span className="mt-1 block text-sm text-muted">{i.tagline}</span></Link></li>
                ))}
              </ul>
            ) : <p className="mt-3 text-muted">{l.onRequest}</p>}
          </section>
          <section id="shipping" className={box}>
            <h2 className="h3">Packing &amp; delivery</h2>
            <p className="mt-3">{p.packaging || 'Packed in food-grade HDPE drums, multi-wall kraft bags with aluminium/PE liners, or nitrogen-flushed pouches with full batch traceability.'}</p>
            <p className="mt-2 text-muted">Export documents such as Phytosanitary certificate, Certificate of Origin, MSDS and Halal/Kosher where applicable. See our <Link href="/shipping-policy" className="link">shipping policy</Link> and <Link href="/refund-policy" className="link">refund policy</Link>.</p>
          </section>
          {!!faqs?.length && (
            <section id="faq" className={box}>
              <h2 className="h3 mb-3">Questions</h2>
              {faqs.map((f) => (
                <details key={f._id} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none justify-between gap-4 py-3 font-semibold">{f.question}<span aria-hidden="true" className="text-green group-open:rotate-45">+</span></summary>
                  <p className="pb-4 text-muted">{f.answer}</p>
                </details>
              ))}
            </section>
          )}
        </div>

        {p.related.length > 0 && (
          <section className="mt-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="h2">{l.related || 'Related products'}</h2>
              <Link href={`/shop?pillar=${p.category.pillar.slug}`} className="link">View all</Link>
            </div>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
              {p.related.map((x: any) => <li key={x.slug}><ProductCard p={x} t={c.product} from={c.list.from} outOfStock={c.list.outOfStock} /></li>)}
            </ul>
          </section>
        )}
      </div>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Product', name: p.name, url: abs(`/shop/${p.slug}`), image: images.map((i: any) => abs(i.url)), offers: p.packs.map((k: any) => ({ '@type': 'Offer', name: k.label, price: k.price, priceCurrency: 'INR', availability: `https://schema.org/${k.stock === 0 ? 'OutOfStock' : 'InStock'}` })) }} />
    </>
  );
}
