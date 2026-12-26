import Link from 'next/link';
import Script from 'next/script';
import { bootstrap } from '@/lib/api';
import { abs } from '@/lib/seo';
import { FooterNewsletter, ScrollTopButton } from './FooterClient';
import { Header } from './Header';
import { Icon } from './Icon';
import { SafeImg } from './SafeImg';
import { CartProvider } from './shop/CartProvider';
import { JsonLd } from './JsonLd';

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const data = await bootstrap();
  const { settings: s, pillars, site } = data;
  const f = site.footer || {};
  const wa = (s.whatsapp || '').replace(/\D/g, '');
  const ga = /^G-[A-Z0-9]+$/.test(s.ga4Id || '') ? s.ga4Id : '';

  return (
    <CartProvider>
      <div className="min-h-screen bg-white text-ink">
        <ScrollTopButton />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-3">
          {site.nav?.skip || 'Skip to content'}
        </a>
        <Header data={data} />
        <main id="main" tabIndex={-1}>{children}</main>

        {/* Aushfood Footer (Pure Tailwind) */}
        <footer className="relative overflow-hidden bg-[#162115] text-white">
          <img
            src="/aushfood/img/home-1/footer-bg.jpg"
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
          />

          <div className="relative z-10">
            {/* CTA Card */}
            <div className="wrap pt-14">
              <div className="relative overflow-hidden rounded-3xl bg-green px-7 py-10 shadow-2xl sm:px-12 sm:py-12">
                <img
                  src="/aushfood/img/home-1/cta-bg.jpg"
                  alt=""
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
                />
                <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                  <div className="max-w-xl">
                    <h2 className="font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                      Ready to source your next ingredient batch?
                    </h2>
                    <p className="mt-3 text-base text-white/90">
                      Configure your technical specs online in under 30 seconds and receive a tailored quote with lab COA details.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center gap-4">
                      <Link
                        href="/get-quote"
                        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 text-sm font-extrabold uppercase tracking-wider text-ink transition-colors hover:bg-white"
                      >
                        Launch Spec Builder <Icon name="arrow" size={16} />
                      </Link>
                      <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-white underline underline-offset-4 hover:text-gold">
                        View Products →
                      </Link>
                    </div>
                  </div>
                  <div className="hidden shrink-0 overflow-hidden rounded-3xl border-4 border-white/25 bg-[#3f6e39] shadow-2xl lg:block">
                    <img
                      src="/images/indian/cta-farmer.jpg"
                      alt="Indian natural ingredient grower holding fresh vegetables"
                      className="h-60 w-52 object-cover object-top"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Watermark */}
            <div className="wrap pt-10 text-center">
              <p className="select-none font-serif text-[clamp(3rem,12vw,10rem)] font-bold leading-none tracking-wider text-white/8">
                AUSHFOODS
              </p>
            </div>

            {/* 4-Column Widgets */}
            <div className="wrap grid gap-10 pb-14 pt-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_1.15fr_1fr]">
              <FooterNewsletter />

              <div>
                <h3 className="font-serif text-xl font-bold text-white">{f.linksTitle || 'Quick Links'}</h3>
                <ul className="mt-4 space-y-2.5 text-sm text-white/80">
                  <li><Link href="/about" className="hover:text-gold">About Us</Link></li>
                  <li><Link href="/request-sample" className="hover:text-gold">Request R&amp;D Sample</Link></li>
                  <li><Link href="/get-quote" className="hover:text-gold">Bulk Quote Builder</Link></li>
                  <li><Link href="/quality-compliance" className="hover:text-gold">Quality &amp; Compliance</Link></li>
                  <li><Link href="/contact" className="hover:text-gold">Contact Export Desk</Link></li>
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-white">{f.pillarsTitle || 'Ingredient Pillars'}</h3>
                <ul className="mt-4 space-y-4">
                  {pillars.slice(0, 3).map((p, idx) => (
                    <li key={p.slug}>
                      <Link href={`/food-ingredients/${p.slug}`} className="group flex items-center gap-3.5">
                        <SafeImg
                          src={p.image?.url}
                          fallbackSrc={idx === 0 ? '/images/indian/about-farmer.jpg' : idx === 2 ? '/images/indian/industry-woman-farmer.jpg' : `/aushfood/img/home-1/recent-${idx + 1}.jpg`}
                          alt={p.name}
                          className="size-16 shrink-0 rounded-xl object-cover object-top"
                        />
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-gold">Pillar 0{idx + 1}</p>
                          <p className="text-sm font-bold text-white group-hover:text-gold">{p.shortName || p.name}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-white">{f.contactTitle || 'Contact Us'}</h3>
                <p className="mt-4 text-sm text-white/75">
                  {f.tagline || 'Complete Natural Ingredient Solutions for Every Industry.'}
                </p>
                <ul className="mt-4 space-y-3 text-sm text-white/85">
                  {s.email && (
                    <li className="flex items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                        <Icon name="mail" size={14} />
                      </span>
                      <a href={`mailto:${s.email}`} className="hover:text-gold">{s.email}</a>
                    </li>
                  )}
                  {wa && (
                    <li className="flex items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                        <Icon name="phone" size={14} />
                      </span>
                      <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" className="hover:text-gold">{s.whatsapp}</a>
                    </li>
                  )}
                  <li className="flex items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gold text-ink">
                      <Icon name="pin" size={14} />
                    </span>
                    <span>{s.address || 'New Delhi, India'}</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Bottom Copyright Bar */}
            <div className="border-t border-white/12 bg-black/25">
              <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5 text-xs text-white/75 sm:text-sm">
                <p>Copyright © {new Date().getFullYear()} {f.copyright || 'Aushfoods'}. All Rights Reserved.</p>
                <div className="flex flex-wrap gap-5">
                  <Link href="/privacy-policy" className="hover:text-gold">Privacy Policy</Link>
                  <Link href="/terms" className="hover:text-gold">Terms</Link>
                  <Link href="/shipping-policy" className="hover:text-gold">Shipping Policy</Link>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>

      <JsonLd data={{
        '@context': 'https://schema.org', '@type': 'Organization', name: s.siteName || 'Aushfoods', url: abs('/'), logo: abs('/brand/logo.png'),
        email: s.email, sameAs: (s.socials || []).map((x) => x.url),
        address: s.address ? { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'IN' } : undefined,
      }} />
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>
      )}
    </CartProvider>
  );
}
