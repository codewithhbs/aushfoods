import Link from 'next/link';
import { HeroSlider } from '@/components/HeroSlider';
import { HomeContactForm } from '@/components/HomeContactForm';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { SafeImg } from '@/components/SafeImg';
import { TestimonialsCarousel } from '@/components/TestimonialsCarousel';
import { bootstrap, get, getPage } from '@/lib/api';
import { heroFrom } from '@/lib/hero';
import { pageMeta } from '@/lib/seo';
import type { Industry, Post } from '@/lib/types';

export const generateMetadata = () => pageMeta('home', '/');

export default async function Home() {
  const [{ pillars, settings }, { content: c }, faqs, industries, { content: about }, { content: quality }, posts] = await Promise.all([
    bootstrap(),
    getPage('home'),
    get<{ _id: string; question: string; answer: string }[]>('/faqs'),
    get<Industry[]>('/industries').catch(() => [] as Industry[]),
    getPage('about'),
    getPage('quality'),
    get<Post[]>('/posts').catch(() => [] as Post[]),
  ]);
  const v = c.v2;
  if (!v) return <p className="wrap py-24">Home page text is missing. Run <code>npm run seed</code> in the backend, then restart it.</p>;

  const allCategories = pillars.flatMap((p) =>
    p.categories.map((cat) => ({ ...cat, pillarSlug: p.slug, pillarName: p.shortName || p.name })),
  );
  const quotes = (v.testimonials?.items || []).filter((t: any) => t.quote);
  const wa = (settings.whatsapp || '').replace(/\D/g, '');

  return (
    <>
      {/* 1. Full-Viewport Aushfood Hero */}
      <HeroSlider hero={heroFrom(v)} />

      {/* 2. Hero Feature Split (Exact Agromy overlapping band) */}
      <section className="relative bg-white pb-12 pt-14 lg:pb-16 lg:pt-20">
        {/* Cream top backdrop that sits behind the left content and top 78% of the photo cards */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[82%] bg-cream lg:h-[78%]" />

        <div className="wrap relative z-10 grid items-stretch gap-8 lg:grid-cols-12 lg:gap-7">
          {/* Column 1: Open clean trust content on cream */}
          <div className="flex flex-col justify-center py-2 lg:col-span-5 lg:pr-4">
            <div className="flex items-start gap-4">
              <img src="/aushfood/img/home-1/icon-1.png" alt="" className="h-14 w-auto shrink-0 object-contain sm:h-16" />
              <p className="text-lg font-extrabold leading-snug text-ink sm:text-[1.1875rem]">
                We believe that to build trusted food &amp; nutrition brands, lab-verified natural ingredients are the key.
              </p>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
              {['Batch-Specific COA Verified', 'FSSAI, ISO 22000 & GMP', 'APEDA & Spices Board', 'Global FOB & Air Cargo'].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm font-semibold text-[#4a4a43]">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-green text-white">
                    <Icon name="check" size={12} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-9 flex items-center gap-4">
              <div className="flex shrink-0 items-center -space-x-3">
                <img
                  src="/images/indian/buyer-avatar-1.jpg"
                  alt="Indian food ingredient partner"
                  className="size-12 rounded-full border-2 border-white object-cover object-top shadow-xs"
                />
                <img
                  src="/images/indian/buyer-avatar-2.jpg"
                  alt="Indian nutraceutical brand partner"
                  className="size-12 rounded-full border-2 border-white object-cover object-top shadow-xs"
                />
                <span className="flex size-12 items-center justify-center rounded-full border-2 border-white bg-green text-xs font-extrabold text-white shadow-xs">
                  78+
                </span>
              </div>
              <p className="text-sm font-medium leading-snug text-[#4a4a43]">
                Trusted by global buyers of <br className="hidden sm:block" /> Indian natural ingredients
              </p>
            </div>
          </div>

          {/* Column 2: Photo card with floating cream inset box at bottom */}
          <div className="lg:col-span-3 xl:col-span-4">
            <Link
              href="/food-ingredients"
              className="group relative flex h-full min-h-[25rem] flex-col justify-end overflow-hidden rounded-2xl bg-[#1b2819] p-4 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-h-[27rem]"
            >
              <img
                src="/images/ingredients/hero-ingredients-1.jpg"
                alt="Natural food ingredient powders and Indian spices"
                className="absolute inset-0 h-full w-full object-cover object-right transition-transform duration-700 group-hover:scale-105"
              />
              <div className="relative z-10 rounded-xl bg-cream px-5 py-6 text-center shadow-lg transition-colors group-hover:bg-white">
                <h2 className="font-serif text-xl font-bold leading-snug text-ink sm:text-2xl">
                  112+ Ingredients
                </h2>
                <div className="mx-auto my-3.5 w-24 border-t border-dashed border-green/55" />
                <p className="mx-auto max-w-[16rem] text-xs leading-relaxed text-muted sm:text-[13px]">
                  Dehydrated powders, botanical extracts, spices, flours &amp; cold-pressed oils from India.
                </p>
                <span className="mt-4 inline-flex items-center justify-center text-green transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden="true">
                  <svg width="46" height="14" viewBox="0 0 46 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 7h42" />
                    <path d="M37 2l7 5-7 5" />
                  </svg>
                </span>
              </div>
            </Link>
          </div>

          {/* Column 3: Clean pure Indian farmer photo card */}
          <div className="lg:col-span-4 xl:col-span-3">
            <Link
              href="/quality-compliance"
              aria-label="Lab-Verified Export Quality"
              className="group relative block h-full min-h-[25rem] overflow-hidden rounded-2xl bg-[#5b8c51] shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:min-h-[27rem]"
            >
              <img
                src="/images/indian/hero-card-farmer.jpg"
                alt="Smiling Indian farmer holding fresh natural produce"
                className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* 3. About Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src="/images/ingredients/hero-ingredients-2.jpg"
              alt="Aushfoods botanical extracts, essential oils, and standardized natural ingredients"
              className="aspect-[4/3] w-full rounded-3xl object-cover shadow-xl"
            />
            <div className="mt-4 rounded-2xl bg-gold p-6 text-ink shadow-xl sm:absolute sm:right-6 sm:-bottom-6 sm:mt-0 sm:w-52">
              <img src="/aushfood/img/home-1/about-icon.png" alt="" className="h-10 w-auto object-contain" />
              <p className="mt-2 font-serif text-4xl font-bold leading-none">112+</p>
              <p className="mt-1 text-sm font-bold">B2B Ingredients</p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
              <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
              {v.about.eyebrow || 'ABOUT AUSHFOODS'}
            </p>
            <h2 className="h2 mt-2 text-ink">{about.headline || v.about.title}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              {(about.paragraphs && about.paragraphs[0]) || v.about.text}
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <div className="flex justify-between text-sm font-bold text-ink">
                  <span>Batch COA &amp; Lab Verification</span>
                  <span>100%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full w-full rounded-full bg-green" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-bold text-ink">
                  <span>Direct Cluster Sourcing</span>
                  <span>95%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-line">
                  <div className="h-full w-[95%] rounded-full bg-gold" />
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 text-sm font-bold text-ink">
              {['APEDA Registered', 'Spices Board India', 'CHEMEXCIL & EIC', 'FSSAI & ISO 22000', 'WHO-GMP & HACCP', 'Global FOB / Air Cargo'].map((item) => (
                <p key={item} className="flex items-center gap-2">
                  <span className="text-green">»</span> {item}
                </p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-green px-7 text-sm font-bold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-green-deep"
              >
                View Products <Icon name="arrow" size={17} />
              </Link>
              <Link
                href="/about"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/25 bg-white px-6 text-sm font-bold uppercase tracking-wider text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
              >
                {v.about.cta || 'About Us'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 3-Column Pillar Promo Banners */}
      <section className="wrap pb-16 lg:pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          {pillars.slice(0, 3).map((p, idx) => {
            const isMiddle = idx === 1;
            return (
              <Link
                key={p.slug}
                href={`/food-ingredients/${p.slug}`}
                className={`group relative flex min-h-[16.5rem] flex-col justify-between overflow-hidden rounded-3xl p-8 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  isMiddle ? 'bg-[#1b2819] text-white' : 'border border-line bg-cream text-ink'
                }`}
              >
                <img
                  src={`/aushfood/img/home-1/shop-banner-${idx + 1}.jpg`}
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: isMiddle
                      ? 'linear-gradient(95deg, rgba(22,34,20,0.96) 0%, rgba(22,34,20,0.82) 52%, rgba(22,34,20,0.28) 100%)'
                      : 'linear-gradient(95deg, rgba(255,252,233,0.97) 0%, rgba(255,252,233,0.88) 48%, rgba(255,252,233,0.18) 100%)',
                  }}
                />
                <div className="relative z-10">
                  <h3 className={`font-serif text-2xl font-bold leading-tight ${isMiddle ? 'text-white' : 'text-ink'}`}>
                    {p.shortName || p.name}
                  </h3>
                  <p className={`mt-2 text-sm font-bold ${isMiddle ? 'text-gold' : 'text-green-deep'}`}>
                    Bulk &amp; R&amp;D Packs
                  </p>
                </div>
                <span className={`relative z-10 mt-8 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider ${isMiddle ? 'text-gold' : 'text-ink group-hover:text-green-deep'}`}>
                  Explore <Icon name="arrow" size={18} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Full-Width R&D Sample CTA Banner */}
      <section className="relative isolate overflow-hidden bg-[#141d13] py-16 text-white lg:py-24">
        <img
          src="/aushfood/img/home-1/cta-banner1-1.jpg"
          alt=""
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/60 to-black/40" />
        <div className="wrap flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-bold uppercase leading-tight text-white sm:text-5xl">
              <span className="text-gold">100%</span> Lab Sample Fee Credited To First Order
            </h2>
            <p className="mt-3 text-base text-white/85">
              Order 100g–500g lab samples shipped globally via DHL/FedEx within 3–4 days with batch-specific COA.
            </p>
          </div>
          <Link
            href="/request-sample"
            className="inline-flex min-h-13 shrink-0 items-center gap-2.5 rounded-full bg-gold px-8 text-sm font-extrabold uppercase tracking-wider text-ink shadow-lg transition-colors hover:bg-white"
          >
            Order R&amp;D Sample <Icon name="arrow" size={18} />
          </Link>
        </div>
      </section>

      {/* 6. All 11 Ingredient Categories Grid */}
      <section className="wrap py-16 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
            <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
            {v.range.eyebrow || 'OUR PRODUCT RANGE'}
          </p>
          <h2 className="h2 mt-2 text-ink">{c.pillars.title}</h2>
          <p className="mt-3 text-muted">{c.pillars.subtitle}</p>
        </div>

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {allCategories.map((cat, idx) => {
            const iconNum = String((idx % 12) + 1).padStart(2, '0');
            return (
              <li key={cat.slug}>
                <Link
                  href={`/food-ingredients/${cat.pillarSlug}/${cat.slug}`}
                  className="group flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-xs transition-all hover:-translate-y-1 hover:border-green hover:shadow-md"
                >
                  <img
                    src={`/aushfood/img/home-1/catagory-${iconNum}.png`}
                    alt={cat.name}
                    className="size-16 shrink-0 rounded-xl bg-cream object-contain p-1.5"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 font-serif text-base font-bold leading-snug text-ink group-hover:text-green">
                      {cat.name}
                    </h3>
                    <p className="mt-1 truncate text-xs font-bold text-green">{cat.pillarName}</p>
                  </div>
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/food-ingredients"
              className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-green bg-cream p-5 transition-all hover:-translate-y-1 hover:bg-gold"
            >
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-green">Master Catalog</p>
                <h3 className="mt-1 font-serif text-lg font-bold text-ink">All 112+ Ingredients</h3>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                <Icon name="arrow" size={16} />
              </span>
            </Link>
          </li>
        </ul>
      </section>

      {/* 7. Pure CSS Marquee Strip */}
      <div className="overflow-hidden border-y border-line bg-cream py-6">
        <div className="aushfood-marquee-track font-serif text-3xl font-bold uppercase tracking-wider text-ink sm:text-5xl">
          {[0, 1, 2, 3].map((n) => (
            <div key={n} className="flex shrink-0 items-center gap-10 pr-10">
              <span className="flex items-center gap-4">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> DEHYDRATED POWDERS
              </span>
              <span className="flex items-center gap-4 text-green">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> BOTANICAL EXTRACTS
              </span>
              <span className="flex items-center gap-4">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> LAB-VERIFIED SPICES
              </span>
              <span className="flex items-center gap-4 text-green">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> COLD-PRESSED OILS
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 8. Our Commitment / 4-Step Sourcing Section */}
      <section className="relative overflow-hidden bg-[#143d22] py-16 text-white lg:py-24">
        <img
          src="/aushfood/img/home-1/service-bg.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="wrap relative z-10">
          <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-gold">
                <img src="/aushfood/img/home-1/sec-2.png" alt="" className="h-4 w-auto" />
                {v.process.eyebrow || 'OUR COMMITMENT'}
              </p>
              <h2 className="h2 mt-2 text-white">{c.steps.title}</h2>
            </div>
            <Link
              href="/get-quote"
              className="inline-flex min-h-12 shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-white"
            >
              Start Spec Builder <Icon name="arrow" size={16} />
            </Link>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {c.steps.items.map((x: any, n: number) => {
              const isGold = n === 1;
              return (
                <div
                  key={x.title}
                  className={`group relative flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-2xl p-7 shadow-xl transition-transform hover:-translate-y-1 ${
                    isGold ? 'bg-gold text-ink' : 'bg-[#1b2819] text-white'
                  }`}
                >
                  {!isGold && (
                    <>
                      <img
                        src={n === 2 ? '/images/indian/step-specialist.jpg' : n === 3 ? '/images/ingredients/hero-ingredients-2.jpg' : `/aushfood/img/home-1/service-0${(n % 4) + 1}.jpg`}
                        alt={x.title}
                        className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(13,22,12,0.28) 0%, rgba(13,22,12,0.74) 45%, rgba(13,22,12,0.96) 100%)' }} />
                    </>
                  )}
                  <div className="relative z-10">
                    <p className={`font-serif text-4xl font-bold leading-none ${isGold ? 'text-ink' : 'text-gold'}`}>
                      0{n + 1}
                    </p>
                    <h3 className={`mt-3 font-serif text-xl font-bold leading-snug ${isGold ? 'text-ink' : 'text-white'}`}>
                      {x.title}
                    </h3>
                    <p className={`mt-3 border-t border-dashed pt-3 text-sm leading-relaxed ${isGold ? 'border-ink/35 text-ink/85' : 'border-white/40 text-white/90'}`}>
                      {x.text}
                    </p>
                    <Link
                      href={n === 2 ? '/request-sample' : '/get-quote'}
                      className={`mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider ${isGold ? 'text-ink' : 'text-gold hover:underline'}`}
                    >
                      {n === 2 ? 'Order Sample' : 'Configure Spec'} <Icon name="arrow" size={14} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Industries We Serve */}
      <section className="bg-cream py-16 lg:py-24">
        <div className="wrap">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
                <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
                {c.industries.subtitle || 'INDUSTRIES WE SERVE'}
              </p>
              <h2 className="h2 mt-2 text-ink">{c.industries.title}</h2>
            </div>
            <Link href="/industries" className="link shrink-0 text-sm font-bold">View all industries →</Link>
          </div>

          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(industries || []).map((ind, idx) => (
              <li key={ind.slug}>
                <Link
                  href={`/industries/${ind.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-green hover:shadow-xl"
                >
                  <div className="relative h-56 overflow-hidden bg-cream">
                    <SafeImg
                      src={ind.image?.url}
                      fallbackSrc={idx % 4 === 2 ? '/images/indian/industry-woman-farmer.jpg' : `/aushfood/img/home-1/project-0${(idx % 4) + 1}.jpg`}
                      alt={ind.name}
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-xl font-bold leading-snug text-ink transition-colors group-hover:text-green sm:text-2xl">
                      {ind.name}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#52514a]">{ind.tagline}</p>
                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-green-deep group-hover:text-green">
                        Explore Solutions
                      </span>
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream text-ink transition-all group-hover:translate-x-0.5 group-hover:bg-gold">
                        <Icon name="arrow" size={16} />
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10. Contact Form Split (Exact Screenshot Overlapping Band) */}
      <section id="contact-section" className="relative isolate scroll-mt-24 bg-white pb-12 pt-16 sm:pt-20 lg:pb-16 lg:pt-24">
        {/* Scenic natural ingredients background covering only the top ~82% so the card overlaps cleanly onto white */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[82%] overflow-hidden bg-[#3f4b3f]">
          <img
            src="/images/ingredients/contact-ingredients-bg.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-black/10" />
          {/* Torn cream/white edge along top */}
          <img
            src="/aushfood/img/home-1/hero-line.png"
            alt=""
            className="pointer-events-none absolute inset-x-0 top-0 w-full rotate-180"
          />
        </div>

        <div className="wrap relative z-10">
          <div className="mx-auto grid max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-[0_24px_60px_rgb(16_24_15/0.14)] lg:grid-cols-12">
            {/* Left Golden Yellow Panel with all-4-rounded inner dark card */}
            <div className="flex flex-col justify-between bg-gold p-7 sm:p-10 lg:col-span-5">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-ink/80">
                  <img src="/aushfood/img/home-1/sec.png" alt="" className="h-3.5 w-auto" />
                  CONTACT US
                </p>
                <h2 className="mt-2 font-serif text-3xl font-bold leading-tight text-ink sm:text-[2.35rem]">
                  Please Get In Touch For Your Order
                </h2>
              </div>

              <div className="mt-8 space-y-6 rounded-[26px] bg-[#1f1f1f] px-6 py-8 text-white sm:px-7">
                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                    <Icon name="phone" size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white/70">WhatsApp Call</p>
                    <a
                      href={wa ? `https://wa.me/${wa}` : '/contact'}
                      className="mt-0.5 block break-words font-serif text-lg font-bold text-white hover:text-gold"
                    >
                      {settings.whatsapp || '+91 98110 00000'}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                    <Icon name="pin" size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white/70">Our Location</p>
                    <p className="mt-0.5 font-serif text-lg font-bold leading-snug text-white">
                      {settings.address || 'New Delhi, India'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                    <Icon name="shield" size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white/70">Working Hours</p>
                    <p className="mt-0.5 text-sm font-bold leading-snug text-white">
                      Mon – Fri: 9.00am – 6.30pm IST <br />
                      Sat: 9.30am – 5.00pm IST
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right White Form Panel */}
            <div className="bg-white p-7 sm:p-10 lg:col-span-7">
              <h3 className="font-serif text-2xl font-bold leading-snug text-ink sm:text-[1.75rem]">
                Get in Touch With Our Ingredient Experts for Lab-Verified Bulk Quotes &amp; COAs
              </h3>
              <HomeContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* 11. Testimonials Carousel */}
      <section className="bg-white py-16 lg:py-24">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
              <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
              OUR TESTIMONIALS
            </p>
            <h2 className="h2 mt-2 text-ink">
              {quotes.length > 0 ? (v.testimonials?.title || 'From Our Happy Customers') : 'Why Global Buyers Choose Aushfoods'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Verified Indian agricultural sourcing, batch-specific COAs, and dependable global dispatch for food, beverage &amp; nutraceutical brands.
            </p>
            <div className="mt-4 inline-flex flex-col items-center gap-1.5">
              <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <span key={s} className="flex size-5 items-center justify-center bg-[#00b67a] text-[11px] font-bold text-white">★</span>
                ))}
              </div>
              <p className="text-xs font-semibold text-muted">
                <strong className="text-sm font-extrabold text-ink">4.9</strong> From 200+ reviews
              </p>
            </div>
          </div>

          <TestimonialsCarousel
            items={
              quotes.length >= 3
                ? quotes.map((t: any, n: number) => ({
                    quote: t.quote,
                    name: t.name,
                    role: t.role,
                    avatar:
                      n % 3 === 0
                        ? '/images/indian/buyer-avatar-1.jpg'
                        : n % 3 === 1
                          ? '/images/indian/about-farmer.jpg'
                          : '/images/indian/buyer-avatar-2.jpg',
                  }))
                : [
                    {
                      quote: 'Every batch ships with a verified Certificate of Analysis covering mesh size, moisture, active assays, and strict microbial safety compliance.',
                      name: 'Rohan Mehta',
                      role: 'Quality & Sourcing Head',
                      avatar: '/images/indian/buyer-avatar-1.jpg',
                    },
                    {
                      quote: 'Direct sourcing from audited Indian clusters with fast 3–4 day DHL/FedEx lab samples and 100% sample fee credited on commercial orders.',
                      name: 'Arjun Nair',
                      role: 'Procurement Director',
                      avatar: '/images/indian/about-farmer.jpg',
                    },
                    {
                      quote: 'Aushfoods eliminated supplier guesswork for our beverage and nutraceutical lines with consistent HPLC specs and smooth export documentation.',
                      name: 'Ananya Sharma',
                      role: 'R&D Formulation Lead',
                      avatar: '/images/indian/buyer-avatar-2.jpg',
                    },
                    {
                      quote: 'Clean-label flours, dehydrated powders, and steam-sterilized spices arrived on schedule with complete phytosanitary and NABL lab documentation.',
                      name: 'Vikram Kulkarni',
                      role: 'Supply Chain Manager',
                      avatar: '/images/indian/step-specialist.jpg',
                    },
                  ]
            }
          />
        </div>
      </section>

      {/* 12. Latest From Our Blog / News (Larger Horizontal Split Cards) */}
      <section className="bg-cream py-16 lg:py-24">
        <div className="mx-auto w-full max-w-[1580px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
                <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
                OUR BLOG AND NEWS
              </p>
              <h2 className="h2 mt-2 text-ink">Latest Insights &amp; Sourcing Guides</h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-gold px-7 text-xs font-extrabold uppercase tracking-wider text-ink shadow-xs transition-all hover:-translate-y-0.5 hover:bg-ink hover:text-white"
            >
              <span>View News</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 xl:grid xl:grid-cols-3 xl:overflow-visible xl:pb-0">
            {(posts && posts.length > 0
              ? posts.slice(0, 3).map((post, idx) => ({
                  href: `/blog/${post.slug}`,
                  title: post.title,
                  text: post.excerpt || 'Technical specifications, export documentation, and sourcing guidance from India.',
                  date: new Date(post.publishedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }),
                  readTime: idx === 0 ? '4 Mins Read' : idx === 1 ? '3 Mins Read' : '5 Mins Read',
                  img: post.image?.url || (idx === 0 ? '/images/indian/step-specialist.jpg' : idx === 1 ? '/images/indian/about-farmer.jpg' : '/images/indian/industry-woman-farmer.jpg'),
                }))
              : [
                  {
                    href: '/quality-compliance',
                    title: 'Understanding Batch COAs, HPLC Assays & NABL Testing',
                    text: 'How every Aushfoods shipment is verified for moisture, mesh size, and microbial safety before dispatch.',
                    date: '10 December 2026',
                    readTime: '4 Mins Read',
                    img: '/images/indian/step-specialist.jpg',
                  },
                  {
                    href: '/request-sample',
                    title: 'How to Evaluate R&D Lab Samples Before Bulk Orders',
                    text: 'Order 100g–500g samples shipped globally in 3–4 days with 100% sample fee credited back.',
                    date: '16 December 2026',
                    readTime: '3 Mins Read',
                    img: '/images/indian/about-farmer.jpg',
                  },
                  {
                    href: '/food-ingredients',
                    title: 'Spray-Dried, Freeze-Dried & Air-Dried Formats Compared',
                    text: 'Compare solubility, flavour retention, shelf life, and cost across dehydrated natural ingredients.',
                    date: '22 December 2026',
                    readTime: '5 Mins Read',
                    img: '/images/indian/industry-woman-farmer.jpg',
                  },
                ]
            ).map((item, idx) => {
              const isDark = idx === 1;
              return (
                <article
                  key={item.href + item.title}
                  className={`group flex min-h-[21rem] min-w-[min(90vw,33rem)] shrink-0 snap-start flex-col overflow-hidden rounded-3xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:flex-row xl:min-w-0 ${
                    isDark ? 'bg-[#333333] text-white' : 'border border-line bg-white text-ink'
                  }`}
                >
                  <div className="relative h-60 w-full shrink-0 overflow-hidden bg-mint sm:h-auto sm:w-[44%]">
                    <SafeImg
                      src={item.img}
                      fallbackSrc="/images/indian/about-farmer.jpg"
                      alt={item.title}
                      className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                    <div>
                      <p className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold ${isDark ? 'text-white/75' : 'text-muted'}`}>
                        <span>{item.date}</span>
                        <span aria-hidden="true">•</span>
                        <span>{item.readTime}</span>
                      </p>
                      <h3 className={`mt-3 line-clamp-2 font-serif text-xl font-bold leading-snug sm:text-[1.35rem] ${isDark ? 'text-white' : 'text-ink group-hover:text-green'}`}>
                        <Link href={item.href}>{item.title}</Link>
                      </h3>
                      <p className={`mt-3 line-clamp-3 text-sm leading-relaxed ${isDark ? 'text-white/75' : 'text-muted'}`}>
                        {item.text}
                      </p>
                    </div>
                    <div className="mt-6">
                      <Link
                        href={item.href}
                        className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-6 text-xs font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-green hover:text-white"
                      >
                        <span>Read More</span>
                        <span aria-hidden="true">↗</span>
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Export FAQ — Balanced 3 + 3 (2-Column) Grid */}
      <section className="border-t border-line bg-white py-16 lg:py-24">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center justify-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
              <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
              {c.faq.title || 'EXPORT FAQ'}
            </p>
            <h2 className="h2 mt-2 text-ink">Before You Enquire</h2>
            <p className="mt-2 text-muted">{v.faqText || 'Quick answers on MOQs, lab COAs, R&D samples, and global export logistics.'}</p>
          </div>

          {(() => {
            const list = [...(faqs || [])];
            if (list.length === 5) {
              list.push({
                _id: 'certs-extra',
                question: 'Which certifications and export registrations do you support?',
                answer: 'Our audited partner clusters hold active FSSAI, ISO 22000, HACCP, WHO-GMP, and US FDA facility registrations, with APEDA, Spices Board, CHEMEXCIL, and EIC export documentation plus Halal/Kosher where required.',
              });
            }
            const mid = Math.ceil(list.length / 2);
            const left = list.slice(0, mid);
            const right = list.slice(mid);
            return (
              <div className="mx-auto mt-10 grid max-w-6xl items-start gap-4 lg:grid-cols-2 lg:gap-6">
                {[left, right].map((col, colIdx) => (
                  <div key={colIdx} className="space-y-4">
                    {col.map((f) => (
                      <details
                        key={f._id}
                        className="group rounded-2xl border border-line bg-cream/60 px-5 transition-colors hover:border-green open:border-green open:bg-white open:shadow-sm sm:px-6"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-sm font-bold text-ink transition-colors hover:text-green sm:text-base">
                          <span>{f.question}</span>
                          <span
                            aria-hidden="true"
                            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-xl font-bold text-green shadow-xs transition-all group-open:rotate-45 group-open:bg-green group-open:text-white"
                          >
                            +
                          </span>
                        </summary>
                        <p className="pb-5 pr-4 text-sm leading-relaxed text-muted">{f.answer}</p>
                      </details>
                    ))}
                  </div>
                ))}
              </div>
            );
          })()}
          {!!faqs?.length && (
            <JsonLd data={{
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
            }} />
          )}
        </div>
      </section>
    </>
  );
}
