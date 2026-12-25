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
      {image?.url && <Image src={image.url} alt={image.alt || ''} fill sizes={sizes} className="object-cover transition-transform duration-500 group-hover:scale-105" />}
    </div>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="flex items-center gap-3 text-sm font-bold text-green"><span className="h-0.5 w-7 bg-green" aria-hidden="true" />{children}</p>;
}

const Cta = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <Link href={href} className="btn btn-solid mt-6">{children}<Icon name="arrow" size={18} /></Link>
);

// Client rule: the home page is information only. No products, prices or item lists.
export default async function Home() {
  const [{ pillars, site }, { content: c }, faqs, industries, { content: about }, { content: quality }] = await Promise.all([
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

      {!!c.hero?.trust?.length && (
        <ul className="bg-green-deep text-white">
          <li className="wrap flex flex-wrap justify-center gap-x-8 gap-y-2 py-3 text-sm font-bold">
            {c.hero.trust.map((x: string) => <span key={x} className="flex items-center gap-2"><Icon name="check" size={16} className="text-gold" />{x}</span>)}
          </li>
        </ul>
      )}

      <ul className="wrap grid grid-cols-2 gap-3 pt-6 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
        {v.cards.map((x: any) => (
          <li key={x.title} className="last:col-span-2 sm:last:col-span-1">
            <Link href={x.href} className="card group block h-full overflow-hidden p-2">
              <Pic image={x.image} sizes="(min-width: 1024px) 18vw, 45vw" className="h-28 rounded-lg lg:h-32" />
              <span className="flex items-center justify-between gap-2 px-1 pt-2 pb-0.5 text-sm font-bold leading-snug">
                {x.title}<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint text-green"><Icon name="arrow" size={16} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="wrap pt-6">
        <ul className="grid grid-cols-2 gap-y-6 rounded-2xl border border-leaf bg-mint px-2 py-6 lg:grid-cols-4">
          {v.features.map((x: any, n: number) => (
            <li key={x.title} className="px-3 text-center lg:border-l lg:border-leaf lg:first:border-l-0">
              <Icon name={FEATURE_ICONS[n % 4]} size={36} className="mx-auto text-green" />
              <p className="mt-2 font-bold">{x.title}</p>
              <p className="text-sm text-muted">{x.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <section className="wrap grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16">
        <div className="relative pb-3 pl-5">
          <span className="absolute bottom-0 left-0 h-4/5 w-2/5 rounded-tl-[6rem] rounded-br-3xl bg-gradient-to-t from-green-deep to-green/60" aria-hidden="true" />
          <Pic image={v.about.image} sizes="(min-width: 1024px) 45vw, 100vw" className="h-72 rounded-tl-[5rem] rounded-br-2xl rounded-tr-2xl rounded-bl-2xl shadow-lg lg:h-96" />
        </div>
        <div>
          <Eyebrow>{v.about.eyebrow}</Eyebrow>
          <h2 className="h2 mt-3">{about.headline || v.about.title}</h2>
          {(about.paragraphs || [v.about.text]).map((t: string) => <p key={t} className="mt-4 text-muted">{t}</p>)}
          <Cta href="/about">{v.about.cta}</Cta>
        </div>
      </section>

      <section className="bg-mint py-12 lg:py-16">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <div className="flex justify-center"><Eyebrow>{v.range.eyebrow}</Eyebrow></div>
            <h2 className="h2 mt-3">{c.pillars.title}</h2>
            <p className="mt-3 text-muted">{c.pillars.subtitle}</p>
          </div>
          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {pillars.map((p) => (
              <li key={p.slug}>
                <Link href={`/food-ingredients/${p.slug}`} className="card group flex h-full flex-col overflow-hidden sm:flex-row">
                  <Pic image={p.image} sizes="(min-width: 768px) 20vw, 100vw" className="h-44 shrink-0 sm:h-auto sm:w-44" />
                  <span className="flex flex-col p-5">
                    <span className="font-serif text-xl font-semibold leading-snug group-hover:text-green">{p.name}</span>
                    <span className="mt-2 text-sm text-muted">{v.pillarCopy?.[p.slug] || p.summary}</span>
                    {v.keyItems?.[p.slug] && <span className="mt-3 text-sm"><b>Key items:</b> {v.keyItems[p.slug]}</span>}
                    <span className="link mt-auto pt-3 text-sm">{c.pillars.linkLabel}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-12 lg:py-16">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center"><Eyebrow>{c.industries.subtitle}</Eyebrow></div>
          <h2 className="h2 mt-3">{c.industries.title}</h2>
        </div>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {(industries || []).map((i, n) => (
            <li key={i.slug}>
              <Link href={`/industries/${i.slug}`} className="card group flex h-full flex-col overflow-hidden">
                <Pic image={i.image} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="h-44" />
                <span className="relative flex flex-1 flex-col p-5 pt-8">
                  <span className="absolute -top-6 left-5 flex size-12 items-center justify-center rounded-full border-4 border-white bg-green text-white"><Icon name={INDUSTRY_ICONS[n % 6]} size={22} /></span>
                  <span className="font-bold leading-snug group-hover:text-green">{i.name}</span>
                  <span className="mt-2 text-sm font-semibold text-green-deep">{i.tagline}</span>
                  <span className="mt-2 text-sm text-muted">{i.details}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-gradient-to-br from-green-deep to-[#04440a] py-12 text-white lg:py-16">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="h2">{quality.headline}</h2>
            <p className="mt-4 text-white/85">{quality.intro}</p>
            <Pic image={quality.image} sizes="(min-width: 1024px) 38vw, 100vw" className="mt-6 h-56 rounded-2xl" />
            <Link href="/quality-compliance" className="btn mt-6 border-white! bg-white text-green-deep focus-visible:outline-gold">{c.quality.linkLabel}<Icon name="arrow" size={18} /></Link>
          </div>
          <div>
            <h3 className="font-sans text-lg font-bold text-gold">{quality.protocolTitle}</h3>
            <ol className="mt-4 space-y-3">
              {(quality.items || []).map((x: any, n: number) => (
                <li key={x.title} className="flex gap-4 rounded-2xl bg-white/10 p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white font-bold text-green-deep">{n + 1}</span>
                  <div><p className="font-bold">{x.title}</p><p className="mt-1 text-sm text-white/85">{x.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-12">
        <div className="wrap text-center">
          <div className="flex justify-center"><Eyebrow>{v.process.eyebrow}</Eyebrow></div>
          <h2 className="h2 mt-3">{c.steps.title}</h2>
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {c.steps.items.map((x: any, n: number) => (
              <li key={x.title} className="relative rounded-t-full rounded-b-2xl bg-gradient-to-b from-mint to-white px-4 pt-8 pb-4">
                <div className="flex items-center justify-center gap-4 text-green">
                  <span className="flex size-9 items-center justify-center rounded-full bg-green font-bold text-white">{n + 1}</span>
                  <Icon name={STEP_ICONS[n % 4]} size={32} />
                </div>
                <h3 className="mt-4 font-sans text-base font-bold">{x.title}</h3>
                <p className="mt-1 text-sm text-muted">{x.text}</p>
                {n < c.steps.items.length - 1 && <Icon name="arrow" className="absolute top-10 -right-6 hidden text-muted lg:block" />}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`wrap grid gap-8 pb-14 ${quotes.length ? 'lg:grid-cols-3' : 'lg:grid-cols-[2fr_1fr]'}`}>
        {quotes.length > 0 && (
          <div>
            <h2 className="text-2xl">{v.testimonials.title}</h2>
            <p className="mt-2 text-sm text-muted">{v.testimonials.text}</p>
            <ul className="mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2">
              {quotes.map((t: any, n: number) => (
                <li key={n} className="card w-full shrink-0 snap-start p-5">
                  <blockquote>{t.quote}</blockquote>
                  <p className="mt-4 text-sm font-bold">{t.name}<span className="block font-normal text-muted">{t.role}</span></p>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div>
          <h2 className="text-2xl">{c.faq.title}</h2>
          <p className="mt-2 text-sm text-muted">{v.faqText}</p>
          <div className="mt-4 space-y-2">
            {(faqs || []).map((f) => (
              <details key={f._id} className="card group px-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-3 text-[0.9375rem] font-semibold">
                  {f.question}<span aria-hidden="true" className="text-xl leading-none text-green group-open:rotate-45">+</span>
                </summary>
                <p className="pb-4 text-sm text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
          {!!faqs?.length && <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })) }} />}
        </div>
        <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-green to-green-deep p-8 text-center text-white">
          <span className="flex size-16 items-center justify-center rounded-full bg-white/20"><Icon name="leaf" size={32} /></span>
          <h2 className="mt-5 font-sans text-2xl font-bold">{v.cta.title}</h2>
          <p className="mt-3">{v.cta.text}</p>
          <Link href="/contact" className="btn mt-6 border-white! bg-white text-green-deep hover:bg-mint focus-visible:outline-gold">{v.cta.button}<Icon name="arrow" size={18} /></Link>
        </div>
      </section>

      <section className="wrap pb-14">
        <div className="flex flex-col items-center gap-5 rounded-3xl bg-gradient-to-r from-green to-green-deep px-6 py-10 text-center text-white">
          <h2 className="h2">{c.cta.headline}</h2>
          <p className="max-w-xl">{c.cta.subtext}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/get-quote" className="btn border-white! bg-white text-green-deep focus-visible:outline-gold">{c.cta.button}</Link>
            <Link href="/request-sample" className="btn border-white! text-white hover:bg-white/10">{c.hero.secondaryCta}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
