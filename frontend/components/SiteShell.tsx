import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { bootstrap } from '@/lib/api';
import { abs } from '@/lib/seo';
import { Header } from './Header';
import { Icon } from './Icon';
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
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:bg-white focus:p-3">{site.nav?.skip}</a>
      <Header data={data} />
      <main id="main" tabIndex={-1}>{children}</main>

      <footer className="bg-gradient-to-b from-green-deep to-[#04440a] text-white [&_a:focus-visible]:outline-gold">
        <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.3fr]">
          <div>
            <Image src={s.wordmark?.url || '/brand/wordmark.png'} alt={s.siteName} width={480} height={76} className="h-auto w-48 brightness-0 invert" />
            <p className="mt-3 text-[0.9375rem]">{f.tagline}</p>
            {!!s.certifications?.length && <p className="mt-3 max-w-xs text-sm text-white/75">{site.labels?.certifications}: {s.certifications.join(', ')}</p>}
            {!!s.socials?.length && (
              <ul className="mt-4 flex flex-wrap gap-3">
                {s.socials.map((x) => <li key={x.url}><a href={x.url} aria-label={x.label} title={x.label} rel="noopener" target="_blank" className="flex size-10 items-center justify-center rounded-full bg-white font-bold text-green-deep">{x.label.slice(0, 2)}</a></li>)}
              </ul>
            )}
          </div>
          <div>
            <h2 className="font-sans text-base font-bold">{f.linksTitle}</h2>
            <ul className="mt-4 space-y-2 text-[0.9375rem]">
              {(f.quick || f.links || []).map((l: any) => <li key={l.href}><Link href={l.href} className="hover:underline">{l.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-sans text-base font-bold">{f.productsTitle || f.pillarsTitle}</h2>
            <ul className="mt-4 space-y-2 text-[0.9375rem]">
              {pillars.map((p) => <li key={p.slug}><Link href={`/food-ingredients/${p.slug}`} className="hover:underline">{p.shortName || p.name}</Link></li>)}
            </ul>
          </div>
          <address className="not-italic">
            <h2 className="font-sans text-base font-bold">{f.contactTitle}</h2>
            <ul className="mt-4 space-y-3 text-[0.9375rem]">
              {wa && <li className="flex gap-2"><Icon name="phone" size={18} /><a href={`https://wa.me/${wa}`}>{s.whatsapp}</a></li>}
              {s.email && <li className="flex gap-2"><Icon name="mail" size={18} /><a className="break-all" href={`mailto:${s.email}`}>{s.email}</a></li>}
              {s.address && <li className="flex gap-2"><Icon name="pin" size={18} />{s.address}</li>}
            </ul>
          </address>
        </div>
        <div className="border-t border-white/20">
          <div className="wrap flex flex-wrap justify-between gap-3 py-4 pb-20 text-sm text-white/80 sm:pr-24 sm:pb-4">
            <p>© {new Date().getFullYear()} {f.copyright}</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {[['/privacy-policy', f.privacy], ['/terms', f.terms], ['/refund-policy', 'Refunds'], ['/cancellation-policy', 'Cancellation'], ['/shipping-policy', 'Shipping'], ['/disclaimer', 'Disclaimer'], ['/cookie-policy', 'Cookies'], ['/image-credits', 'Image credits']].map(([href, label]) => <li key={href}><Link href={href} className="hover:underline">{label}</Link></li>)}
            </ul>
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
