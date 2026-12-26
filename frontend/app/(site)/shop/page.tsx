import Link from 'next/link';
import { Icon } from '@/components/Icon';
import { ProductCard } from '@/components/shop/ProductCard';
import { Pagination } from '@/components/Pagination';
import Image from 'next/image';
import { bootstrap, fresh, getPage } from '@/lib/api';
import { pageMeta } from '@/lib/seo';
import { type Paged, type ShopItem } from '@/lib/types';

export const generateMetadata = () => pageMeta('shop', '/shop');

const KEYS = ['q', 'pillar', 'category', 'min', 'max', 'stock', 'sort', 'page'] as const;

export default async function Shop({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const params = Object.fromEntries(KEYS.map((k) => [k, typeof sp[k] === 'string' ? (sp[k] as string).slice(0, 80) : ''])) as Record<(typeof KEYS)[number], string>;
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  const [data, { content: c }, { pillars, site }] = await Promise.all([fresh<Paged<ShopItem>>(`/shop?${query}`), getPage('shop'), bootstrap()]);
  const f = c.filters;
  const l = c.list;

  const link = (patch: Record<string, string>) => {
    const q = new URLSearchParams(Object.entries({ ...params, page: '', ...patch }).filter(([, v]) => v));
    return q.size ? `/shop?${q}` : '/shop';
  };
  const current = pillars.find((p) => p.slug === params.pillar);
  const categoryName = pillars.flatMap((p) => p.categories).find((x) => x.slug === params.category)?.name;
  const applied = [
    params.q && [`“${params.q}”`, { q: '' }],
    current && [current.shortName || current.name, { pillar: '', category: '' }],
    categoryName && [categoryName, { category: '' }],
    (params.min || params.max) && [`₹${params.min || 0} – ${params.max ? `₹${params.max}` : 'any'}`, { min: '', max: '' }],
    params.stock && [f.inStock, { stock: '' }],
  ].filter(Boolean) as [string, Record<string, string>][];
  const sorts = [['', f.sortName], ['price-asc', f.sortPriceAsc], ['price-desc', f.sortPriceDesc], ['new', f.sortNew]];
  const row = (on: boolean) => `flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm ${on ? 'bg-green font-bold text-white' : 'hover:bg-mint'}`;

  return (
    <>
      <header
        className="relative isolate overflow-hidden border-b border-teal-soft bg-teal text-white"
        style={{ backgroundImage: "url('/aushfood/img/inner/breadcroumb-img.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(90deg, rgba(20, 31, 18, 0.88) 0%, rgba(20, 31, 18, 0.65) 100%)' }} />
        <div className="wrap py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="text-sm text-white/80">
            <Link href="/" className="hover:text-white hover:underline underline-offset-4">{site.labels?.home || 'Home'}</Link>
            <span className="mx-2 text-white/40">|</span>
            <span className="font-bold text-gold">{c.headline}</span>
          </nav>
          <h1 className="page-title mt-2 font-serif uppercase tracking-tight text-white">{current ? current.name : c.headline}</h1>
          <p className="mt-2 max-w-xl text-white/85">{current?.summary || c.intro}</p>
        </div>
      </header>

      <div className="wrap py-6 pb-24">
        <nav aria-label={f.pillar} className="flex gap-3 overflow-x-auto pb-4">
          {[{ slug: '', name: f.allPillars, image: undefined as any, shortName: '' }, ...pillars].map((p) => {
            const on = params.pillar === p.slug && !(p.slug === '' && params.category);
            return (
              <Link key={p.slug} href={link({ pillar: p.slug, category: '' })} className={`flex shrink-0 items-center gap-3 rounded-full border py-1.5 pr-5 pl-1.5 text-sm font-bold ${on ? 'border-green bg-mint text-green-deep' : 'border-line hover:border-green'}`}>
                <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-full bg-mint text-green">
                  {p.image?.url ? <Image src={p.image.url} alt="" fill sizes="44px" className="object-cover" /> : <Icon name="grid" size={20} />}
                </span>
                {p.shortName || p.name}
              </Link>
            );
          })}
        </nav>

        <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
          <aside className="min-w-0 lg:sticky lg:top-24">
            <span id="search" className="block scroll-mt-40" />
            <input type="checkbox" id="filters" className="peer sr-only" />
            <label htmlFor="filters" className="btn btn-outline w-full peer-focus-visible:outline-3 peer-focus-visible:outline-green lg:hidden">{f.search} &amp; {f.category}</label>
            <div className="card mt-3 hidden max-h-none p-4 peer-checked:block lg:mt-0 lg:block lg:max-h-[calc(100dvh-13rem)] lg:overflow-y-auto">
              <h2 className="font-sans text-base font-bold">{f.category}</h2>
              <ul className="mt-2">
                <li><Link href={link({ category: '' })} className={row(!params.category)}>{f.allCategories}</Link></li>
                {pillars.filter((p) => !current || p.slug === current.slug).flatMap((p) => p.categories).map((x) => (
                  <li key={x.slug}><Link href={link({ category: x.slug })} className={row(params.category === x.slug)}>{x.name}</Link></li>
                ))}
              </ul>
              <form action="/shop" className="mt-4 space-y-4 border-t border-line pt-4">
                {(['pillar', 'category', 'sort'] as const).map((k) => params[k] && <input key={k} type="hidden" name={k} value={params[k]} />)}
                <label className="label mb-0">{f.search}<input type="search" name="q" defaultValue={params.q} className="field mt-1" /></label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="label mb-0">{f.min}<input type="number" min={0} name="min" defaultValue={params.min} className="field mt-1" /></label>
                  <label className="label mb-0">{f.max}<input type="number" min={0} name="max" defaultValue={params.max} className="field mt-1" /></label>
                </div>
                <label className="flex min-h-11 items-center gap-2"><input type="checkbox" name="stock" value="1" defaultChecked={params.stock === '1'} className="size-5 accent-green" />{f.inStock}</label>
                <button className="btn btn-solid w-full">{f.apply}</button>
              </form>
            </div>
          </aside>

          <section aria-label={c.headline} className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-mint px-4 py-3">
              <p className="text-sm font-bold">{data.total} {l.results}</p>
              <nav aria-label={f.sort} className="flex max-w-full gap-1 overflow-x-auto text-sm">
                {sorts.map(([k, label]) => <Link key={k} href={link({ sort: k })} aria-current={params.sort === k ? 'true' : undefined} className="shrink-0 rounded-full px-3 py-1.5 font-semibold hover:bg-white aria-[current=true]:bg-green aria-[current=true]:text-white">{label}</Link>)}
              </nav>
            </div>
            {applied.length > 0 && (
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                {applied.map(([label, patch]) => <Link key={label} href={link(patch)} className="flex items-center gap-1.5 rounded-full border border-green px-3 py-1 font-semibold text-green">{label}<Icon name="close" size={14} /><span className="sr-only">remove</span></Link>)}
                <Link href="/shop" className="link">{f.reset}</Link>
              </p>
            )}
            {data.rows.length === 0 ? (
              <p className="card mt-4 p-8 text-center">{l.empty} <Link href="/get-quote" className="link">{site.labels?.getQuote}</Link></p>
            ) : (
              <ul className="mt-4 grid grid-cols-1 gap-3.5 min-[420px]:grid-cols-2 sm:gap-5 md:grid-cols-3">
                {data.rows.map((p) => <li key={p.slug}><ProductCard p={p} t={c.product} from={l.from} outOfStock={l.outOfStock} /></li>)}
              </ul>
            )}
            <Pagination path="/shop" params={params} page={data.page} pages={data.pages} labels={l} />
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-green-deep p-6 text-white">
              <div><p className="font-serif text-xl font-semibold">Need bulk volumes or a custom spec?</p><p className="text-sm text-white/80">Tell us mesh, moisture and certifications. We reply with pricing and COA details.</p></div>
              <Link href="/get-quote" className="btn border-white! bg-white text-green-deep">{site.labels?.getQuote}</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
