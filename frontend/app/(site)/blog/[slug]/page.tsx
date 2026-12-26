import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { Markdown } from '@/components/Markdown';
import { SafeImg } from '@/components/SafeImg';
import { bootstrap, get, getPage, must, slug } from '@/lib/api';
import { abs, meta } from '@/lib/seo';
import type { Post } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

const load = async (params: Props['params']) => must<Post>(`/posts/${slug((await params).slug)}`);

function readMinutes(text?: string) {
  const words = (text || '').replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  return meta(`/blog/${p.slug}`, p.seo, { title: p.title, description: p.excerpt, image: p.image?.url });
}

export default async function BlogPost({ params }: Props) {
  const [p, blog, { site, settings, pillars }, allPosts] = await Promise.all([
    load(params),
    getPage('blog'),
    bootstrap(),
    get<Post[]>('/posts').catch(() => [] as Post[]),
  ]);

  const related = (allPosts || []).filter((item) => item.slug !== p.slug).slice(0, 3);
  const dateLabel = new Date(p.publishedAt).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
  const mins = readMinutes(p.body);
  const wa = (settings.whatsapp || '').replace(/\D/g, '');

  return (
    <>
      {/* Editorial Dark Hero */}
      <header className="relative isolate overflow-hidden bg-[#162115] text-white">
        <img
          src="/images/ingredients/hero-ingredients-1.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(180deg, rgba(16,28,15,0.88) 0%, rgba(16,28,15,0.92) 100%)' }}
        />

        <Breadcrumbs
          dark
          items={[
            { name: blog.content.headline || 'Blog', href: '/blog' },
            { name: p.title, href: `/blog/${p.slug}` },
          ]}
        />

        <div className="wrap pb-14 pt-6 sm:pb-16 lg:pb-20">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-ink">
                <Icon name="leaf" size={13} />
                Sourcing Insights
              </span>
              <time dateTime={p.publishedAt} className="text-xs font-semibold text-white/80 sm:text-sm">
                {dateLabel}
              </time>
              <span className="text-white/40" aria-hidden="true">•</span>
              <span className="text-xs font-semibold text-white/80 sm:text-sm">{mins} min read</span>
            </div>

            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {p.title}
            </h1>

            {p.excerpt && (
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
                {p.excerpt}
              </p>
            )}

            <div className="mt-6 flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green text-sm font-extrabold text-white shadow-sm">
                {(p.author || settings.siteName || 'A')[0].toUpperCase()}
              </span>
              <div className="leading-tight">
                <p className="text-sm font-bold text-white">{p.author || `${settings.siteName} Editorial Team`}</p>
                <p className="text-xs text-white/65">New Delhi Export Desk</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content + Sticky Sidebar */}
      <div className="bg-cream py-10 pb-20 sm:py-14">
        <div className="wrap grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {/* Left Article Column */}
          <article className="min-w-0 overflow-hidden rounded-3xl border border-line bg-white shadow-sm">
            {p.image?.url && (
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-mint">
                <SafeImg
                  src={p.image.url}
                  fallbackSrc="/images/ingredients/hero-ingredients-2.jpg"
                  alt={p.image.alt || p.title}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}

            <div className="p-6 sm:p-10">
              <div className="prose max-w-none text-[1.0625rem] leading-[1.8] text-[#2f2f2b] [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-ink [&_h3]:mt-6 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-ink [&_strong]:text-ink [&_ul]:space-y-2">
                <Markdown source={p.body} />
              </div>

              {/* Inline B2B CTA Box */}
              <div className="mt-12 rounded-2xl border border-green/25 bg-mint p-6 sm:p-8">
                <p className="text-xs font-extrabold uppercase tracking-wider text-green-deep">
                  Ready to Source This Format?
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-ink">
                  Get Batch-Verified Pricing &amp; Lab COA
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  Configure your exact mesh size, moisture limit, and compliance requirements or order a 100g–500g R&amp;D lab sample shipped globally within 3–4 days.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/get-quote"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 text-xs font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-white"
                  >
                    Get Bulk Quote <Icon name="arrow" size={14} />
                  </Link>
                  <Link
                    href="/request-sample"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-green bg-white px-5 text-xs font-bold uppercase tracking-wider text-green-deep transition-colors hover:bg-green hover:text-white"
                  >
                    Request R&amp;D Sample
                  </Link>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-2 text-sm font-bold text-green-deep hover:text-ink"
                >
                  <Icon name="arrow" size={16} className="rotate-180" />
                  <span>Back to All Articles</span>
                </Link>
                <Link href="/food-ingredients" className="link text-sm">
                  Explore 112+ Ingredients →
                </Link>
              </div>
            </div>
          </article>

          {/* Right Sticky Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            {/* Dark Export Desk Card */}
            <div className="rounded-3xl bg-[#1b2819] p-6 text-white shadow-lg">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold">
                Direct Export Desk
              </p>
              <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-white">
                Need Custom Specs or a Sample Kit?
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-white/75">
                Share your ingredient requirement and get FOB/CIF pricing with batch COA details.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Link
                  href="/get-quote"
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gold px-5 text-xs font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                >
                  Build Spec &amp; Quote <Icon name="arrow" size={14} />
                </Link>
                {wa && (
                  <a
                    href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello Aushfoods, I read "${p.title}" and would like to enquire.`)}`}
                    target="_blank"
                    rel="noopener"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-xs font-bold text-white transition-colors hover:bg-green"
                  >
                    <Icon name="phone" size={14} />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>

            {/* Related Articles */}
            {related.length > 0 && (
              <div className="rounded-3xl border border-line bg-white p-6 shadow-xs">
                <h2 className="font-serif text-lg font-bold text-ink">More Articles</h2>
                <ul className="mt-4 space-y-4">
                  {related.map((r) => (
                    <li key={r.slug}>
                      <Link href={`/blog/${r.slug}`} className="group flex items-start gap-3.5">
                        <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-mint">
                          <SafeImg
                            src={r.image?.url}
                            fallbackSrc="/images/ingredients/hero-ingredients-1.jpg"
                            alt={r.title}
                            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-[11px] font-semibold text-muted">
                            {new Date(r.publishedAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              timeZone: 'Asia/Kolkata',
                            })}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-sm font-bold leading-snug text-ink group-hover:text-green">
                            {r.title}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Quick Ingredient Pillars */}
            <div className="rounded-3xl border border-line bg-white p-6 shadow-xs">
              <h2 className="font-serif text-lg font-bold text-ink">Ingredient Pillars</h2>
              <ul className="mt-3 divide-y divide-line">
                {pillars.map((pil) => (
                  <li key={pil.slug}>
                    <Link
                      href={`/food-ingredients/${pil.slug}`}
                      className="flex items-center justify-between gap-2 py-2.5 text-sm font-semibold text-ink transition-colors hover:text-green"
                    >
                      <span className="truncate">{pil.shortName || pil.name}</span>
                      <Icon name="arrow" size={14} className="shrink-0 text-green" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: p.title,
          description: p.excerpt,
          image: p.image?.url ? abs(p.image.url) : undefined,
          datePublished: p.publishedAt,
          dateModified: p.updatedAt,
          author: { '@type': p.author ? 'Person' : 'Organization', name: p.author || settings.siteName },
          publisher: { '@type': 'Organization', name: settings.siteName },
          mainEntityOfPage: abs(`/blog/${p.slug}`),
        }}
      />
    </>
  );
}
