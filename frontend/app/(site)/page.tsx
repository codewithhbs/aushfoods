import Link from 'next/link';
import { HeroSlider } from '@/components/HeroSlider';
import { Icon } from '@/components/Icon';
import { JsonLd } from '@/components/JsonLd';
import { SafeImg } from '@/components/SafeImg';
import { bootstrap, get, getPage } from '@/lib/api';
import { heroFrom } from '@/lib/hero';
import { pageMeta } from '@/lib/seo';
import type { Industry } from '@/lib/types';

export const generateMetadata = () => pageMeta('home', '/');

export default async function Home() {
  const [{ pillars, settings }, { content: c }, faqs, industries, { content: about }, { content: quality }] = await Promise.all([
    bootstrap(),
    getPage('home'),
    get<{ _id: string; question: string; answer: string }[]>('/faqs'),
    get<Industry[]>('/industries'),
    getPage('about'),
    getPage('quality'),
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

      {/* 2. Hero Feature Split */}
      <section className="bg-cream py-14 lg:py-20">
        <div className="wrap grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-line bg-white p-7 shadow-sm transition-shadow hover:shadow-md lg:col-span-5">
            <div>
              <img src="/aushfood/img/home-1/icon-1.png" alt="" className="h-14 w-auto object-contain" />
              <p className="mt-5 text-lg font-bold leading-snug text-ink">
                We believe that to build trusted food &amp; nutrition brands, lab-verified natural ingredients are the key.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {['Batch-Specific COA Verified', 'FSSAI, ISO 22000 & GMP', 'APEDA & Spices Board', 'Global FOB & Air Cargo'].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm font-bold text-ink">
                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-green text-white shadow-xs">
                      <Icon name="check" size={12} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7 flex items-center gap-4 border-t border-line pt-5">
              <div className="flex shrink-0 items-center -space-x-3">
                <img
                  src="/images/indian/buyer-avatar-1.jpg"
                  alt="Indian food ingredient partner"
                  className="size-11 rounded-full border-2 border-white object-cover object-top shadow-xs"
                />
                <img
                  src="/images/indian/buyer-avatar-2.jpg"
                  alt="Indian nutraceutical brand partner"
                  className="size-11 rounded-full border-2 border-white object-cover object-top shadow-xs"
                />
                <span className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-green text-xs font-extrabold text-white shadow-xs">
                  78+
                </span>
              </div>
              <p className="text-sm font-bold leading-snug text-ink">
                Trusted by global buyers of <br /> Indian natural ingredients
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            <Link
              href="/food-ingredients"
              className="group relative flex min-h-[23rem] flex-col justify-end overflow-hidden rounded-3xl bg-[#1b2819] p-7 text-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <img src="/aushfood/img/home-1/hero-card-1.jpg" alt="Standardized Ingredients" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
              <div className="relative z-10">
                <h2 className="font-serif text-2xl font-bold text-white">112+ Standardized Ingredients</h2>
                <div className="my-3 h-0.5 w-14 bg-gold transition-all duration-300 group-hover:w-20" />
                <p className="text-sm text-white/85">Dehydrated powders, botanical extracts, spices, flours &amp; cold-pressed oils from India.</p>
                <span className="mt-4 inline-flex size-10 items-center justify-center rounded-full bg-gold text-ink transition-transform group-hover:translate-x-1">
                  <Icon name="arrow" size={17} />
                </span>
              </div>
            </Link>

            <Link
              href="/quality-compliance"
              className="group relative flex min-h-[23rem] flex-col justify-end overflow-hidden rounded-3xl bg-[#5b8c51] p-7 text-white shadow-md transition-all hover:-translate-y-1 hover:shadow-xl"
            >
              <img src="/images/indian/hero-card-farmer.jpg" alt="Indian farmer holding fresh natural produce" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="relative z-10">
                <h2 className="font-serif text-2xl font-bold text-white">Lab-Verified Export Quality</h2>
                <div className="my-3 h-0.5 w-14 bg-gold transition-all duration-300 group-hover:w-20" />
                <p className="text-sm text-white/85">Mandatory batch COA, HPLC/GC-MS assays &amp; NABL third-party testing before dispatch.</p>
                <span className="mt-4 inline-flex size-10 items-center justify-center rounded-full bg-white text-ink transition-all group-hover:translate-x-1 group-hover:bg-gold">
                  <Icon name="arrow" size={17} />
                </span>
              </div>
            </Link>
          </div>
        </div>

        {/* Aushfood Trust Stats Bar */}
        <div className="wrap mt-8">
          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-line bg-white p-6 shadow-xs sm:grid-cols-4 sm:divide-x sm:divide-line">
            {[
              { value: '112+', label: 'Standardized Ingredients' },
              { value: '100%', label: 'Batch COA Verified' },
              { value: '11', label: 'Specialized Categories' },
              { value: '3–4 Days', label: 'DHL / FedEx Samples' },
            ].map((stat) => (
              <div key={stat.label} className="text-center sm:px-4">
                <p className="font-serif text-2xl font-bold text-green sm:text-3xl">{stat.value}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. About Section */}
      <section className="bg-white py-16 lg:py-24">
        <div className="wrap grid items-center gap-12 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <img
              src="/images/indian/about-farmer.jpg"
              alt="Indian grower showcasing fresh harvest for Aushfoods"
              className="aspect-square w-full rounded-3xl object-cover object-top shadow-xl"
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
                className={`group relative flex min-h-[16rem] flex-col justify-between overflow-hidden rounded-3xl p-8 shadow-md transition-transform hover:-translate-y-1 ${
                  isMiddle ? 'bg-[#1b2819] text-white' : 'bg-cream text-ink border border-line'
                }`}
              >
                <img
                  src={`/aushfood/img/home-1/shop-banner-${idx + 1}.jpg`}
                  alt=""
                  className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                    isMiddle ? 'opacity-35' : 'opacity-25'
                  }`}
                />
                <div className="relative z-10">
                  <h3 className={`font-serif text-2xl font-bold leading-tight ${isMiddle ? 'text-white' : 'text-ink'}`}>
                    {p.shortName || p.name}
                  </h3>
                  <p className={`mt-2 text-sm font-semibold ${isMiddle ? 'text-gold' : 'text-green'}`}>
                    Bulk &amp; R&amp;D Packs
                  </p>
                </div>
                <span className={`relative z-10 mt-8 inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider ${isMiddle ? 'text-gold' : 'text-ink group-hover:text-green'}`}>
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
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> NATURAL
              </span>
              <span className="flex items-center gap-4 text-green">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> LAB-VERIFIED
              </span>
              <span className="flex items-center gap-4">
                <img src="/aushfood/img/home-2/flower.png" alt="" className="size-9 object-contain" /> EXPORT-READY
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
                        src={n === 2 ? '/images/indian/step-specialist.jpg' : `/aushfood/img/home-1/service-0${(n % 4) + 1}.jpg`}
                        alt={x.title}
                        className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />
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
                  className="group relative flex min-h-[21rem] flex-col justify-end overflow-hidden rounded-3xl bg-[#1b2819] p-6 text-white shadow-md"
                >
                  <SafeImg
                    src={ind.image?.url}
                    fallbackSrc={idx % 4 === 2 ? '/images/indian/industry-woman-farmer.jpg' : `/aushfood/img/home-1/project-0${(idx % 4) + 1}.jpg`}
                    alt={ind.name}
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="relative z-10">
                    <h3 className="font-serif text-2xl font-bold leading-snug text-white group-hover:text-gold">
                      {ind.name}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-white/85">{ind.tagline}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold">
                      Explore Solutions <Icon name="arrow" size={14} />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 10. Get In Touch & Quality Protocol */}
      <section className="relative overflow-hidden bg-white py-16 lg:py-24">
        <div className="wrap grid items-stretch gap-8 lg:grid-cols-[0.95fr_1.25fr]">
          <div className="flex flex-col justify-between rounded-3xl bg-[#1b2819] p-8 text-white shadow-xl sm:p-10">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-gold">Export Desk</p>
              <h2 className="h2 mt-2 text-white">Please Get In Touch For Your Bulk Order</h2>
              <p className="mt-3 text-sm leading-relaxed text-white/80">
                Direct sourcing from India&apos;s premier processing clusters with mandatory batch COA and full export documentation.
              </p>
            </div>

            <div className="mt-8 space-y-5">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                  <Icon name="phone" size={20} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white/70">WhatsApp Export Desk</p>
                  <a href={wa ? `https://wa.me/${wa}` : '/contact'} className="font-serif text-xl font-bold text-white hover:text-gold">
                    {settings.whatsapp || '+91 98110 00000'}
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                  <Icon name="pin" size={20} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white/70">Head Office</p>
                  <p className="font-serif text-lg font-bold text-white">{settings.address || 'New Delhi, India'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                  <Icon name="shield" size={20} />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white/70">Certifications</p>
                  <p className="text-sm font-bold text-white">
                    {(settings.certifications || ['FSSAI', 'ISO 22000', 'WHO-GMP', 'APEDA']).join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-line bg-cream p-8 shadow-sm sm:p-10">
            <h3 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
              {quality.headline || 'Uncompromising Quality. Verified Before Every Dispatch.'}
            </h3>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {(quality.items || []).map((q: any, n: number) => (
                <div key={q.title} className="rounded-2xl border border-line bg-white p-5">
                  <p className="text-sm font-extrabold text-green">0{n + 1}. {q.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{q.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/get-quote"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-white"
              >
                Launch Spec Builder <Icon name="arrow" size={16} />
              </Link>
              <Link
                href="/request-sample"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-bold uppercase tracking-wider text-white transition-colors hover:bg-green"
              >
                Request R&amp;D Sample
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Testimonials & Export FAQ */}
      <section className="border-t border-line bg-cream py-16 lg:py-24">
        <div className="wrap">
          <div className="mx-auto max-w-2xl text-center">
            <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-green">
              <img src="/aushfood/img/home-1/sec.png" alt="" className="h-4 w-auto" />
              {c.faq.title || 'EXPORT FAQ'}
            </p>
            <h2 className="h2 mt-2 text-ink">Before You Enquire</h2>
            <p className="mt-2 text-muted">{v.faqText || 'Quick answers on MOQs, lab COAs, R&D samples, and global export logistics.'}</p>
          </div>

          {quotes.length > 0 && (
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {quotes.map((t: any, n: number) => (
                <div key={n} className="rounded-2xl border border-line bg-white p-6 shadow-xs">
                  <p className="text-base leading-relaxed text-ink">“{t.quote}”</p>
                  <p className="mt-4 font-bold text-green">
                    {t.name} <span className="block text-xs font-normal text-muted">{t.role}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mx-auto mt-10 max-w-4xl divide-y divide-line rounded-3xl border border-line bg-white px-6 shadow-sm sm:px-8">
            {(faqs || []).map((f) => (
              <details key={f._id} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-bold text-ink transition-colors hover:text-green">
                  <span>{f.question}</span>
                  <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-cream text-xl font-bold text-green transition-all group-open:rotate-45 group-open:bg-green group-open:text-white">+</span>
                </summary>
                <p className="pb-5 pr-10 text-sm leading-relaxed text-muted">{f.answer}</p>
              </details>
            ))}
          </div>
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
