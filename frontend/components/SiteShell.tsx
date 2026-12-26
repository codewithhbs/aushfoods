import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { bootstrap } from '@/lib/api';
import { abs } from '@/lib/seo';
import { FooterNewsletter, ScrollTopButton } from './FooterClient';
import { Header } from './Header';
import { Icon } from './Icon';
import { CartProvider } from './shop/CartProvider';
import { JsonLd } from './JsonLd';

function SocialGlyph({ label }: { label: string }) {
  const k = label.toLowerCase();
  if (k.includes('insta')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (k.includes('face')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  if (k.includes('you')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="5" width="20" height="14" rx="4" /><path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (k.includes('link')) {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" /><rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
      </svg>
    );
  }
  if (k.includes('twit') || k === 'x') {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 4l16 16M20 4L4 20" />
      </svg>
    );
  }
  return <span className="text-xs font-bold uppercase">{label.slice(0, 2)}</span>;
}

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const data = await bootstrap();
  const { settings: s, pillars, site } = data;
  const f = site.footer || {};
  const wa = (s.whatsapp || '').replace(/\D/g, '');
  const ga = /^G-[A-Z0-9]+$/.test(s.ga4Id || '') ? s.ga4Id : '';

  return (
    <CartProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-3">{site.nav?.skip}</a>
      <Header data={data} />
      <main id="main" tabIndex={-1}>{children}</main>

      <footer className="bg-[#101311] text-white [&_a:focus-visible]:outline-gold">
        <FooterNewsletter />

        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.35fr]">
          <div>
            <Link href="/" className="inline-flex items-center rounded-xl bg-white px-4 py-2.5 shadow-sm">
              <Image src="/brand/logo.png" alt={s.siteName || 'Aushfoods'} width={200} height={132} className="h-11 w-auto object-contain" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">{f.tagline}</p>
            {!!s.certifications?.length && (
              <p className="mt-3 max-w-xs text-xs text-white/50">
                {site.labels?.certifications}: {s.certifications.join(' · ')}
              </p>
            )}
            {!!s.socials?.length && (
              <ul className="mt-5 flex flex-wrap gap-2.5">
                {s.socials.map((x) => (
                  <li key={x.url}>
                    <a
                      href={x.url}
                      aria-label={x.label}
                      title={x.label}
                      rel="noopener"
                      target="_blank"
                      className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-colors hover:border-green hover:bg-green hover:text-white"
                    >
                      <SocialGlyph label={x.label} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-white">{f.productsTitle || f.pillarsTitle || 'Shop'}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li><Link href="/shop" className="transition-colors hover:text-white">All Products</Link></li>
              {pillars.map((p) => (
                <li key={p.slug}>
                  <Link href={`/food-ingredients/${p.slug}`} className="transition-colors hover:text-white">{p.shortName || p.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-white">{f.linksTitle || 'Company'}</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              {(f.quick || f.links || []).map((l: any) => (
                <li key={l.href}><Link href={l.href} className="transition-colors hover:text-white">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-white">Support</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/65">
              <li><Link href="/account/orders" className="transition-colors hover:text-white">My Orders</Link></li>
              <li><Link href="/account" className="transition-colors hover:text-white">My Account</Link></li>
              <li><Link href="/cart" className="transition-colors hover:text-white">Cart</Link></li>
              <li><Link href="/request-sample" className="transition-colors hover:text-white">Request Sample</Link></li>
              <li><Link href="/get-quote" className="transition-colors hover:text-white">Get Bulk Quote</Link></li>
            </ul>
          </div>

          <address className="not-italic">
            <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-white">{f.contactTitle || 'Contact'}</h2>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              {s.address && (
                <li className="flex items-start gap-2.5">
                  <Icon name="pin" size={16} className="mt-0.5 text-white/50" />
                  <span className="leading-relaxed">{s.address}</span>
                </li>
              )}
              {wa && (
                <li className="flex items-center gap-2.5">
                  <Icon name="phone" size={16} className="text-white/50" />
                  <a href={`https://wa.me/${wa}`} className="transition-colors hover:text-white">{s.whatsapp}</a>
                </li>
              )}
              {s.email && (
                <li className="flex items-center gap-2.5">
                  <Icon name="mail" size={16} className="text-white/50" />
                  <a className="break-all transition-colors hover:text-white" href={`mailto:${s.email}`}>{s.email}</a>
                </li>
              )}
            </ul>
          </address>
        </div>

        <div className="border-t border-white/10">
          <div className="wrap flex flex-wrap items-center justify-between gap-4 py-5 pb-20 text-xs text-white/55 sm:pr-24 sm:pb-5">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <p>© {new Date().getFullYear()} {f.copyright}</p>
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {[['/privacy-policy', f.privacy], ['/terms', f.terms], ['/refund-policy', 'Refund Policy'], ['/cancellation-policy', 'Cancellation'], ['/shipping-policy', 'Shipping'], ['/disclaimer', 'Disclaimer'], ['/cookie-policy', 'Cookies'], ['/image-credits', 'Image credits']].map(([href, label]) => (
                  <li key={href}><Link href={href} className="transition-colors hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-[10px] font-extrabold tracking-tight text-[#1c241c] shadow-sm">
                <span className="rounded bg-[#098410]/10 px-1.5 py-0.5 text-[#098410]">UPI</span>
                <span className="rounded bg-[#1a1f71]/10 px-1.5 py-0.5 text-[#1a1f71]">VISA</span>
                <span className="rounded bg-[#eb001b]/10 px-1.5 py-0.5 text-[#b3140f]">Mastercard</span>
                <span className="rounded bg-[#0f4c81]/10 px-1.5 py-0.5 text-[#0f4c81]">RuPay</span>
                <span className="rounded bg-[#f7f8f3] px-1.5 py-0.5 text-[#4d574c] ring-1 ring-[#d9d8cc]">NetBanking</span>
              </div>
              <ScrollTopButton />
            </div>
          </div>
        </div>
      </footer>

      {wa && (
        <a href={`https://wa.me/${wa}?text=${encodeURIComponent(site.whatsapp?.message || '')}`} target="_blank" rel="noopener"
          className="fixed bottom-4 right-4 z-30 flex size-14 items-center justify-center rounded-full bg-green text-white shadow-lg hover:bg-green-deep" aria-label={site.whatsapp?.label}>
          <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
            <path d="M3.5 20.5l1.3-4.6A8.5 8.5 0 1 1 8.2 19.2z" />
            <path d="M8.7 8.2c.3-.6.9-.6 1.200-.1l.9 2c.1.3-.5.9-.7 1.2.8 1.700 2 2.800 3.700 3.600.3-.3.8-1.100 1.100-1l1.900.9c.3.2.2 1.200-.6 1.800-1 .8-2.600.6-4.400-.3-2.400-1.200-4.600-3.600-4.700-5.800 0-1 .6-1.900 1.600-2.300z" />
          </svg>
        </a>
      )}

      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Organization', name: s.siteName, url: abs('/'), logo: abs(s.logo?.url || '/brand/logo.png'), email: s.email || undefined, telephone: wa ? `+${wa}` : undefined, address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressCountry: 'IN' }, sameAs: (s.socials || []).map((x) => x.url) }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: s.siteName, url: abs('/') }} />
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>
      )}
    </CartProvider>
  );
}
