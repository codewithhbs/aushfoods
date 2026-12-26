'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Bootstrap } from '@/lib/types';
import { Icon } from './Icon';
import { useCart } from './shop/CartProvider';

function SocialSvg({ label }: { label: string }) {
  const k = label.toLowerCase();
  if (k.includes('face')) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14 9h3V5h-3a5 5 0 0 0-5 5v2H6v4h3v8h4v-8h3l1-4h-4v-2a1 1 0 0 1 1-1z" />
      </svg>
    );
  }
  if (k.includes('insta')) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (k.includes('link')) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM20.44 13.02c0-3.12-1.66-4.57-3.88-4.57-1.79 0-2.59.98-3.04 1.67V8.5h-3.38c.04.9 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.27-.66.87-1.35 1.89-1.35 1.33 0 1.86 1.02 1.86 2.51V19.5h3.38l-.03-6.48Z" />
      </svg>
    );
  }
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  );
}

const DEFAULT_SOCIALS = [
  { label: 'Facebook', url: 'https://facebook.com' },
  { label: 'Instagram', url: 'https://instagram.com' },
  { label: 'LinkedIn', url: 'https://linkedin.com' },
  { label: 'X', url: 'https://x.com' },
];

export function Header({ data }: { data: Bootstrap }) {
  const { pillars, industries, settings } = data;
  const { count, user } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === '/';
  const [sticky, setSticky] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDrop, setOpenDrop] = useState<'ingredients' | 'industries' | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setSearchOpen(false);
    setMobileOpen(false);
    setOpenDrop(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setSticky(window.scrollY > 90);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const wa = (settings.whatsapp || '').replace(/\D/g, '');
  const phoneDisplay = settings.whatsapp || '+91 98110 00000';
  const socials = settings.socials?.length ? settings.socials : DEFAULT_SOCIALS;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    setSearchOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      {/* Aushfood Top Utility Bar */}
      <div className="relative z-50 bg-cream text-xs font-semibold text-ink sm:text-[13px]">
        <div className="wrap flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-2.5">
          <p className="flex min-w-0 items-center gap-2 text-muted">
            <Icon name="leaf" size={14} className="shrink-0 text-green" />
            <span className="truncate">{data.site.footer?.tagline || 'Pure Ingredients. Global Impact.'}</span>
          </p>

          <div className="hidden items-center gap-6 md:flex">
            {settings.email && (
              <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-ink hover:text-green">
                <span className="flex size-7 items-center justify-center rounded-md bg-gold text-ink">
                  <Icon name="mail" size={14} />
                </span>
                {settings.email}
              </a>
            )}
            <span className="flex items-center gap-2 text-ink">
              <span className="flex size-7 items-center justify-center rounded-md bg-gold text-ink">
                <Icon name="pin" size={14} />
              </span>
              {settings.address || 'New Delhi, India'}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            {socials.slice(0, 4).map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noopener"
                aria-label={s.label}
                className="flex size-7 items-center justify-center rounded-full bg-gold text-ink transition-colors hover:bg-green hover:text-white"
              >
                <SocialSvg label={s.label} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header
        className={`z-40 w-full transition-all ${
          sticky
            ? 'fixed top-0 left-0 bg-[#141d13]/95 py-2.5 shadow-lg backdrop-blur-md'
            : isHome
              ? 'relative bg-[#1b2819] py-3.5 shadow-sm lg:-mb-[5.25rem] lg:bg-transparent lg:py-0 lg:pt-5 lg:shadow-none'
              : 'relative bg-[#1b2819] py-3.5 shadow-sm'
        }`}
      >
        <div className="wrap flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-6 xl:gap-12">
            <Link href="/" className="inline-flex shrink-0 items-center rounded-lg bg-white px-3 py-1.5 shadow-sm">
              <Image src="/brand/logo.png" alt={settings.siteName || 'Aushfoods'} width={180} height={60} priority className="h-9 w-auto object-contain sm:h-10" />
            </Link>

            <nav aria-label="Main" className="hidden items-center gap-5 text-[15px] font-bold text-white lg:flex xl:gap-7">
              <Link href="/" className={`whitespace-nowrap transition-colors hover:text-gold ${pathname === '/' ? 'text-gold' : ''}`}>
                Home
              </Link>

              <div
                className="relative"
                onMouseEnter={() => setOpenDrop('ingredients')}
                onMouseLeave={() => setOpenDrop(null)}
              >
                <Link
                  href="/food-ingredients"
                  className="flex items-center gap-1.5 whitespace-nowrap py-2 transition-colors hover:text-gold"
                >
                  Ingredients
                  <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                </Link>
                {openDrop === 'ingredients' && (
                  <div className="absolute top-full left-0 z-50 w-72 pt-2">
                    <ul className="overflow-hidden rounded-xl border-t-[3px] border-green bg-white py-2 shadow-2xl">
                      {pillars.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/food-ingredients/${p.slug}`}
                            className="block border-b border-line/60 px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-mint hover:text-green-deep"
                          >
                            {p.shortName || p.name}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href="/food-ingredients"
                          className="block px-5 py-2.5 text-sm font-extrabold text-green transition-colors hover:bg-mint"
                        >
                          All 11 Categories →
                        </Link>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div
                className="relative"
                onMouseEnter={() => setOpenDrop('industries')}
                onMouseLeave={() => setOpenDrop(null)}
              >
                <Link
                  href="/industries"
                  className="flex items-center gap-1.5 whitespace-nowrap py-2 transition-colors hover:text-gold"
                >
                  Industries
                  <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                </Link>
                {openDrop === 'industries' && (
                  <div className="absolute top-full left-0 z-50 w-72 pt-2">
                    <ul className="overflow-hidden rounded-xl border-t-[3px] border-green bg-white py-2 shadow-2xl">
                      {industries.map((i) => (
                        <li key={i.slug}>
                          <Link
                            href={`/industries/${i.slug}`}
                            className="block border-b border-line/60 px-5 py-2.5 text-sm font-bold text-ink last:border-b-0 transition-colors hover:bg-mint hover:text-green-deep"
                          >
                            {i.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <Link href="/shop" className={`whitespace-nowrap transition-colors hover:text-gold ${pathname.startsWith('/shop') ? 'text-gold' : ''}`}>
                Shop
              </Link>
              <Link href="/quality-compliance" className={`whitespace-nowrap transition-colors hover:text-gold ${pathname === '/quality-compliance' ? 'text-gold' : ''}`}>
                Quality
              </Link>
              <Link href="/get-quote" className={`whitespace-nowrap transition-colors hover:text-gold ${pathname === '/get-quote' ? 'text-gold' : ''}`}>
                Bulk Quote
              </Link>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              aria-label="Search ingredients"
              onClick={() => setSearchOpen(true)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white transition-all hover:bg-gold hover:text-ink"
            >
              <Icon name="search" size={18} />
            </button>

            <Link
              href={user ? '/account' : '/login'}
              aria-label={user ? 'Dashboard' : 'Sign in'}
              title={user ? `Dashboard (${user.name || user.phone})` : 'Sign in'}
              className={`flex size-10 items-center justify-center rounded-full transition-all hover:bg-gold hover:text-ink ${
                user ? 'bg-green text-white ring-2 ring-gold/70' : 'bg-white/12 text-white'
              }`}
            >
              <Icon name={user ? 'grid' : 'user'} size={18} />
            </Link>

            <Link
              href="/cart"
              aria-label={`Cart (${count})`}
              className="relative flex size-10 items-center justify-center rounded-full bg-white/12 text-white transition-all hover:bg-gold hover:text-ink"
            >
              <Icon name="cart" size={18} />
              <span className="absolute -top-1 -right-1 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-ink shadow-xs">
                {count}
              </span>
            </Link>

            <a
              href={wa ? `https://wa.me/${wa}` : '/contact'}
              target={wa ? '_blank' : undefined}
              rel={wa ? 'noopener' : undefined}
              className="hidden items-center gap-2.5 text-white transition-opacity hover:opacity-90 2xl:flex"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-green text-white shadow-sm">
                <Icon name="phone" size={18} />
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] font-semibold text-white/80">Export Desk</span>
                <span className="block whitespace-nowrap font-serif text-sm font-bold text-white">{phoneDisplay}</span>
              </span>
            </a>

            <Link
              href="/get-quote"
              className="hidden min-h-10 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 text-xs font-extrabold uppercase tracking-wider text-ink shadow-md transition-all hover:-translate-y-0.5 hover:bg-white lg:inline-flex"
            >
              <span>Get Quote</span>
              <Icon name="arrow" size={14} />
            </Link>

            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="flex size-10 cursor-pointer items-center justify-center rounded-lg bg-white/15 text-white lg:hidden"
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative flex h-full w-72 max-w-[85vw] flex-col bg-[#1b2819] p-6 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <Link href="/" onClick={() => setMobileOpen(false)} className="inline-flex rounded-lg bg-white px-2.5 py-1">
                <Image src="/brand/logo.png" alt="Aushfoods" width={140} height={46} className="h-8 w-auto object-contain" />
              </Link>
              <button type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)} className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white">
                <Icon name="close" size={18} />
              </button>
            </div>
            <nav className="mt-6 flex flex-col gap-3 text-base font-bold">
              <Link href="/" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">Home</Link>
              <Link href="/food-ingredients" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">Ingredients</Link>
              <Link href="/industries" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">Industries</Link>
              <Link href="/shop" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">Shop</Link>
              <Link href="/quality-compliance" onClick={() => setMobileOpen(false)} className="py-1.5 hover:text-gold">Quality</Link>
              <Link href={user ? '/account' : '/login'} onClick={() => setMobileOpen(false)} className="py-1.5 text-gold">
                {user ? 'My Dashboard' : 'Sign in / Register'}
              </Link>
              <Link href="/request-sample" onClick={() => setMobileOpen(false)} className="py-1.5 text-gold">Request R&amp;D Sample</Link>
              <Link href="/get-quote" onClick={() => setMobileOpen(false)} className="py-1.5 text-gold">Bulk Quote</Link>
            </nav>
          </div>
        </div>
      )}

      {/* Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-xs" onClick={() => setSearchOpen(false)} />
          <form onSubmit={submitSearch} className="relative z-10 flex w-full max-w-xl overflow-hidden rounded-full bg-white shadow-2xl">
            <input
              type="search"
              autoFocus
              placeholder="Search ingredients, extracts, spices..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 px-6 py-4 text-base text-ink outline-none"
            />
            <button type="submit" className="cursor-pointer bg-green px-7 text-white transition-colors hover:bg-green-deep">
              <Icon name="search" size={20} />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
