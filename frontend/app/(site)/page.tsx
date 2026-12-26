import Image from 'next/image';
import Link from 'next/link';
import { HeroSlider } from '@/components/HeroSlider';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { bootstrap, get, getPage } from '@/lib/api';
import { heroFrom } from '@/lib/hero';
import { pageMeta } from '@/lib/seo';
import type { Img, Industry } from '@/lib/types';

export const generateMetadata = () => pageMeta('home', '/');

const FEATURE_ICONS = ['leaf', 'shield', 'globe', 'hands'];
const STEP_ICONS = ['search', 'shield', 'truck', 'hands'];
const INDUSTRY_ICONS = ['capsule', 'bread', 'cup', 'drop', 'snack', 'cone'];

function Pic({ image, sizes, className }: { image?: Img; sizes: string; className: string }) {
  return (
    <div className={`relative overflow-hidden bg-mint ${className}`}>
      {image?.url && <Image src={image.url} alt={image.alt || ''} fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-105" />}
    </div>
  );
}

// Client rule: the home page is information only. No products, prices or item lists.
export default async function Home() {
  const [{ pillars }, { content: c }, faqs, industries, { content: about }, { content: quality }] = await Promise.all([
    bootstrap(),
    getPage('home'),
    get<{ _id: string; question: string; answer: string }[]>('/faqs'),
    get<Industry[]>('/industries'),
    getPage('about'),
    getPage('quality'),
  ]);
  const v = c.v2;
  if (!v) return <p className="wrap py-24">Home page text is missing. Run <code>npm run seed</code> in the backend, then restart it.</p>;
  const quotes = (v.testimonials?.items || []).filter((t: any) => t.quote);

  return (
    <>
      <HeroSlider hero={heroFrom(v)} />

      {/* 1. Architectural Trust Bar (Warm Cream #f7f5eb) */}
      {!!c.hero?.trust?.length && (
        <div className="border-b border-line bg-cream">
          <ul className="wrap flex flex-wrap items-center justify-center gap-x-10 gap-y-2.5 py-4 text-xs font-extrabold uppercase tracking-wider text-teal sm:text-[13px]">
            {c.hero.trust.map((x: string) => (
              <li key={x} className="flex items-center gap-2">
                <Icon name="check" size={16} className="text-green" />
                <span>{x}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 2. Clean 5-Column Category Strip */}
      <section className="wrap pt-10 pb-8 sm:pt-14">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {v.cards.map((x: any) => (
            <li key={x.title} className="last:col-span-2 sm:last:col-span-1">
              <Link
                href={x.href}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white p-2.5 shadow-[0_4px_16px_rgb(7_28_31/0.04)] transition-all hover:-translate-y-1 hover:border-green hover:shadow-[0_14px_28px_rgb(7_28_31/0.1)]"
              >
                <Pic image={x.image} sizes="(min-width: 1024px) 18vw, 45vw" className="aspect-[16/10] w-full rounded-lg" />
                <div className="flex flex-1 items-center justify-between gap-2 px-1.5 pt-3 pb-1">
                  <span className="text-sm font-bold leading-snug text-teal group-hover:text-green">{x.title}</span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-mint text-green transition-colors group-hover:bg-teal group-hover:text-white">
                    <Icon name="arrow" size={14} />
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Minimalist Numbered Value Pillars */}
      <section className="wrap py-8 sm:py-12">
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {v.features.map((x: any, n: number) => (
            <li key={x.title} className="border-t-2 border-teal/15 pt-5 transition-colors hover:border-green">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-widest text-green">0{n + 1}</span>
                <Icon name={FEATURE_ICONS[n % 4]} size={22} className="text-teal" />
              </div>
              <h3 className="mt-3 font-sans text-base font-extrabold text-teal">{x.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{x.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 4. Editorial About Split */}
      <section className="border-t border-line bg-white py-14 lg:py-20">
        <div className="wrap grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div className="overflow-hidden rounded-2xl border border-line bg-cream p-3 shadow-sm">
            <Pic image={v.about.image} sizes="(min-width: 1024px) 46vw, 100vw" className="aspect-[16/11] w-full rounded-xl" />
          </div>

          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-green">{v.about.eyebrow}</p>
            <h2 className="h2 mt-3 text-teal">{about.headline || v.about.title}</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted">
              {(about.paragraphs || [v.about.text]).map((t: string) => (
                <p key={t}>{t}</p>
              ))}
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 border-y border-line py-4 sm:max-w-md">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-teal">Lab Verified</p>
                <p className="mt-0.5 text-xs text-muted">Batch COA &amp; traceability</p>
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-teal">Direct Sourcing</p>
                <p className="mt-0.5 text-xs text-muted">Farm-to-factory supply</p>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link href="/about" className="btn btn-solid">
                {v.about.cta}
                <Icon name="arrow" size={18} />
              </Link>
              <Link href="/quality-compliance" className="btn btn-outline">
                Quality &amp; Compliance
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Dark Slate-Teal Ingredient Pillars (#071c1f) */}
      <section className="bg-teal py-16 text-white lg:py-24">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-4 border-b border-white/12 pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-gold">{v.range.eyebrow}</p>
              <h2 className="h2 mt-3 text-white">{c.pillars.title}</h2>
              <p className="mt-3 text-white/75">{c.pillars.subtitle}</p>
            </div>
            <Link href="/food-ingredients" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-gold hover:underline">
              Browse all categories <Icon name="arrow" size={16} />
            </Link>
          </div>

          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {pillars.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/food-ingredients/${p.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/12 bg-teal-soft transition-all hover:border-gold/60 hover:bg-white/10 sm:flex-row"
                >
                  <Pic image={p.image} sizes="(min-width: 768px) 22vw, 100vw" className="h-52 shrink-0 sm:h-auto sm:w-52" />
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-2xl font-semibold leading-snug text-white group-hover:text-gold">{p.name}</h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-white/75">{v.pillarCopy?.[p.slug] || p.summary}</p>
                    {v.keyItems?.[p.slug] && (
                      <p className="mt-4 rounded-lg border border-white/10 bg-black/25 px-3.5 py-2.5 text-xs leading-relaxed text-white/85">
                        <strong className="text-gold">Key items:</strong> {v.keyItems[p.slug]}
                      </p>
                    )}
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-bold text-gold">
                      {c.pillars.linkLabel} <Icon name="arrow" size={16} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Industries We Serve */}
      <section className="wrap py-16 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-green">{c.industries.subtitle}</p>
            <h2 className="h2 mt-2.5 text-teal">{c.industries.title}</h2>
          </div>
          <Link href="/industries" className="link shrink-0 text-sm">View all applications →</Link>
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {(industries || []).map((i, n) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="card group flex h-full flex-col overflow-hidden">
                <Pic image={i.image} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="aspect-[16/10] w-full" />
                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-mint text-green-deep">
                      <Icon name={INDUSTRY_ICONS[n % 6]} size={18} />
                    </span>
                    <h3 className="font-sans text-lg font-extrabold leading-snug text-teal group-hover:text-green">{i.name}</h3>
                  </div>
                  <p className="mt-3 text-xs font-bold uppercase tracking-wide text-green">{i.tagline}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{i.details}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 7. Quality Protocol (Warm Cream #f7f5eb) */}
      <section className="border-y border-line bg-cream py-16 lg:py-24">
        <div className="wrap grid items-start gap-12 lg:grid-cols-[1fr_1.35fr]">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-green">Quality Assurance</p>
            <h2 className="h2 mt-3 text-teal">{quality.headline}</h2>
            <p className="mt-4 leading-relaxed text-muted">{quality.intro}</p>
            <Pic image={quality.image} sizes="(min-width: 1024px) 38vw, 100vw" className="mt-6 aspect-[16/10] rounded-xl border border-line shadow-md" />
            <Link href="/quality-compliance" className="btn btn-solid mt-7">
              {c.quality.linkLabel}
              <Icon name="arrow" size={18} />
            </Link>
          </div>

          <div>
            <h3 className="font-sans text-xs font-extrabold uppercase tracking-[0.16em] text-teal">{quality.protocolTitle}</h3>
            <ol className="mt-4 space-y-3.5">
              {(quality.items || []).map((x: any, n: number) => (
                <li key={x.title} className="flex gap-4 rounded-xl border border-line bg-white p-5 shadow-xs">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-teal text-sm font-extrabold text-white">
                    0{n + 1}
                  </span>
                  <div>
                    <p className="font-bold text-teal">{x.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{x.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 8. 4-Step Sourcing Timeline */}
      <section className="wrap py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-green">{v.process.eyebrow}</p>
          <h2 className="h2 mt-3 text-teal">{c.steps.title}</h2>
        </div>

        <ol className="relative mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="pointer-events-none absolute top-9 right-16 left-16 hidden h-0.5 bg-line lg:block" aria-hidden="true" />
          {c.steps.items.map((x: any, n: number) => (
            <li key={x.title} className="relative flex flex-col items-center text-center">
              <div className="relative z-10 flex size-18 items-center justify-center rounded-xl border border-line bg-white text-teal shadow-sm">
                <Icon name={STEP_ICONS[n % 4]} size={28} />
                <span className="absolute -top-2.5 -right-2.5 flex size-7 items-center justify-center rounded-full bg-green text-xs font-extrabold text-white shadow">
                  {n + 1}
                </span>
              </div>
              <h3 className="mt-5 font-sans text-base font-extrabold text-teal">{x.title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{x.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 9. Testimonials, FAQs & Specialist Desk (Soft Mint-White #f2f7f0) */}
      <section className="border-t border-line bg-mint py-16 lg:py-20">
        <div className="wrap grid gap-10 lg:grid-cols-[1.05fr_1.35fr]">
          <div className="space-y-6">
            {quotes.length > 0 && (
              <div>
                <h2 className="font-sans text-2xl font-extrabold text-teal">{v.testimonials.title}</h2>
                <p className="mt-1 text-sm text-muted">{v.testimonials.text}</p>
                <ul className="mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2">
                  {quotes.map((t: any, n: number) => (
                    <li key={n} className="card w-full shrink-0 snap-start p-6">
                      <blockquote className="text-base leading-relaxed text-teal">“{t.quote}”</blockquote>
                      <p className="mt-4 text-sm font-bold text-green">
                        {t.name}
                        <span className="block text-xs font-normal text-muted">{t.role}</span>
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-teal p-8 text-white shadow-lg">
              <span className="inline-flex size-12 items-center justify-center rounded-lg bg-white/10 text-gold">
                <Icon name="leaf" size={24} />
              </span>
              <h2 className="mt-4 font-sans text-2xl font-extrabold">{v.cta.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">{v.cta.text}</p>
              <Link href="/contact" className="btn mt-6 border-gold! bg-gold text-teal hover:border-white! hover:bg-white focus-visible:outline-gold">
                {v.cta.button}
                <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-sans text-2xl font-extrabold text-teal">{c.faq.title}</h2>
            <p className="mt-1 text-sm text-muted">{v.faqText}</p>
            <div className="mt-5 divide-y divide-line rounded-xl border border-line bg-white px-6 shadow-xs">
              {(faqs || []).map((f) => (
                <details key={f._id} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[0.9375rem] font-bold text-teal">
                    {f.question}
                    <span aria-hidden="true" className="text-xl font-normal text-green transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-4 text-sm leading-relaxed text-muted">{f.answer}</p>
                </details>
              ))}
            </div>
            {!!faqs?.length && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }} />}
          </div>
        </div>
      </section>
    </>
  );
}
