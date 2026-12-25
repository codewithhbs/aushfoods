'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { Bootstrap } from '@/lib/types';
import { HeaderCart } from './shop/HeaderCart';
import { Icon } from './Icon';

function SearchBar({ label, pillars, className }: { label: string; pillars?: Bootstrap['pillars']; className: string }) {
  return (
    <form action="/shop" role="search" className={`items-stretch overflow-hidden rounded-full border-2 border-green bg-white ${className}`}>
      {pillars && (
        <select name="pillar" aria-label="Search in" className="hidden w-40 shrink-0 cursor-pointer border-r border-line bg-mint pl-4 text-sm font-semibold lg:block">
          <option value="">All categories</option>
          {pillars.map((p) => <option key={p.slug} value={p.slug}>{p.shortName || p.name}</option>)}
        </select>
      )}
      <input type="search" name="q" aria-label={label} placeholder={label} className="min-h-11 w-full min-w-0 px-4 outline-offset-[-3px]" />
      <button aria-label={label} className="flex w-14 shrink-0 cursor-pointer items-center justify-center bg-green text-white hover:bg-green-deep"><Icon name="search" size={20} /></button>
    </form>
  );
}

type Menu = 'ingredients' | 'industries' | 'mobile' | null;

export function Header({ data }: { data: Bootstrap }) {
  const { pillars, industries, settings } = data;
  const t = data.site.nav || {};
  const [open, setOpen] = useState<Menu>(null);
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      root.current?.querySelector<HTMLButtonElement>(`[data-menu="${open}"]`)?.focus();
      setOpen(null);
    };
    const outside = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(null);
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);

  const toggle = (m: Menu) => setOpen(open === m ? null : m);
  const trigger = (m: 'industries', label: string) => (
    <button type="button" data-menu={m} aria-expanded={open === m} aria-controls={`menu-${m}`} onClick={() => toggle(m)}
      className="flex h-full cursor-pointer items-center gap-1.5 whitespace-nowrap font-medium hover:text-green aria-expanded:text-green">
      {label}
      <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true" className={open === m ? 'rotate-180' : ''}><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
    </button>
  );

  const navLink = (href: string, label: string) => (
    <Link href={href} aria-current={pathname === href ? 'page' : undefined} className="flex h-full items-center border-b-[3px] border-transparent font-semibold whitespace-nowrap hover:text-green aria-[current=page]:border-green aria-[current=page]:text-green">{label}</Link>
  );

  return (
    <header ref={root} className="sticky top-0 z-40 bg-white shadow-[0_2px_12px_rgb(28_36_28/0.08)]">
      <div className="hidden bg-green-deep text-white sm:block">
        <div className="wrap flex justify-between gap-4 py-1.5 text-xs">
          <p className="flex items-center gap-2"><Icon name="leaf" size={14} />{data.site.footer?.tagline}</p>
          <p className="flex gap-5">
            {settings.email && <a href={`mailto:${settings.email}`} className="hidden items-center gap-1.5 hover:underline md:flex"><Icon name="mail" size={14} />{settings.email}</a>}
            <Link href="/quality-compliance" className="hover:underline">{t.quality}</Link>
            <Link href="/request-sample" className="hover:underline">{t.sample}</Link>
          </p>
        </div>
      </div>

      <div className="wrap flex h-[4.25rem] items-center justify-between gap-2 sm:gap-6">
        <button type="button" data-menu="mobile" aria-label={open === 'mobile' ? t.close : t.menu} aria-expanded={open === 'mobile'} aria-controls="menu-mobile" onClick={() => toggle('mobile')} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-mint text-green-deep nav:hidden">
          <Icon name={open === 'mobile' ? 'close' : 'menu'} />
        </button>
        <Link href="/" className="shrink-0 max-nav:mr-auto" onClick={() => setOpen(null)}>
          <Image src={settings.wordmark?.url || '/brand/wordmark.png'} alt={settings.wordmark?.alt || settings.siteName} width={480} height={76} priority className="h-auto w-32 sm:w-40" />
        </Link>

        <SearchBar label={t.search} pillars={pillars} className="hidden max-w-2xl flex-1 md:flex" />

        <div className="flex items-center gap-1">
          <HeaderCart t={t} />
          <Link href="/get-quote" className="btn btn-solid ml-2 hidden rounded-full! whitespace-nowrap xl:inline-flex">{t.b2b || t.quote}</Link>
        </div>
      </div>
      <div className="wrap pb-2 md:hidden"><SearchBar label={t.search} className="flex" /></div>

      <nav aria-label="Main" className="hidden h-12 border-t border-line nav:block">
        <div className="wrap flex h-full items-center gap-7 text-[0.9375rem]">
          <button type="button" data-menu="ingredients" aria-expanded={open === 'ingredients'} aria-controls="menu-ingredients" onClick={() => toggle('ingredients')} className="flex h-9 cursor-pointer items-center gap-2 rounded-full bg-green px-5 font-bold text-white hover:bg-green-deep">
            <Icon name="grid" size={17} />{t.ingredients}
          </button>
          {navLink('/shop', t.shop)}
          {trigger('industries', t.industrial || t.industries)}
          {navLink('/quality-compliance', t.quality)}
          {navLink('/about', t.about)}
          {navLink('/blog', t.blog)}
          {navLink('/contact', data.site.footer?.contactTitle)}
          <Link href="/request-sample" className="ml-auto flex items-center gap-2 font-bold text-green"><Icon name="box" size={18} />{t.sample}</Link>
        </div>
      </nav>

      {open === 'ingredients' && (
        <div id="menu-ingredients" className="absolute inset-x-0 top-full hidden border-b-2 border-green bg-white nav:block">
          <div className="wrap grid grid-cols-4 gap-8 py-8">
            {pillars.map((p) => (
              <div key={p.slug} className="border-t border-ink pt-3">
                <Link href={`/food-ingredients/${p.slug}`} className="block font-serif text-lg font-semibold leading-snug hover:text-green">{p.name}</Link>
                <ul className="mt-3 space-y-2 text-[0.9375rem]">
                  {p.categories.map((c) => (
                    <li key={c.slug}><Link href={`/food-ingredients/${p.slug}/${c.slug}`} className="leading-snug text-muted hover:text-green hover:underline">{c.name}</Link></li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-4"><Link href="/food-ingredients" className="link">{t.allIngredients}</Link></div>
          </div>
        </div>
      )}

      {open === 'industries' && (
        <div id="menu-industries" className="absolute inset-x-0 top-full hidden border-b-2 border-green bg-white nav:block">
          <ul className="wrap grid grid-cols-3 gap-x-8 py-6">
            {industries.map((i) => (
              <li key={i.slug} className="border-b border-line"><Link href={`/industries/${i.slug}`} className="block py-3 font-medium hover:text-green">{i.name}</Link></li>
            ))}
            <li className="col-span-3 pt-4"><Link href="/industries" className="link">{t.allIndustries}</Link></li>
          </ul>
        </div>
      )}

      {open === 'mobile' && (
        <nav id="menu-mobile" aria-label="Main" className="max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-line bg-white nav:hidden">
          <div className="wrap py-4">
            <details className="border-b border-line">
              <summary className="cursor-pointer py-3 font-semibold">{t.ingredients}</summary>
              <ul className="pb-3">
                <li><Link href="/food-ingredients" className="link block py-2">{t.allIngredients}</Link></li>
                {pillars.map((p) => (
                  <li key={p.slug} className="pt-2">
                    <Link href={`/food-ingredients/${p.slug}`} className="block py-2 font-serif font-semibold">{p.name}</Link>
                    <ul className="border-l-2 border-gold pl-3">
                      {p.categories.map((c) => <li key={c.slug}><Link href={`/food-ingredients/${p.slug}/${c.slug}`} className="block py-2 text-[0.9375rem]">{c.name}</Link></li>)}
                    </ul>
                  </li>
                ))}
              </ul>
            </details>
            <details className="border-b border-line">
              <summary className="cursor-pointer py-3 font-semibold">{t.industries}</summary>
              <ul className="pb-3">
                <li><Link href="/industries" className="link block py-2">{t.allIndustries}</Link></li>
                {industries.map((i) => <li key={i.slug}><Link href={`/industries/${i.slug}`} className="block py-2">{i.name}</Link></li>)}
              </ul>
            </details>
            <Link href="/shop" className="block border-b border-line py-3 font-semibold">{t.shop}</Link>
            <Link href="/account" className="block border-b border-line py-3 font-semibold">{t.account}</Link>
            <Link href="/quality-compliance" className="block border-b border-line py-3 font-semibold">{t.quality}</Link>
            <Link href="/about" className="block border-b border-line py-3 font-semibold">{t.about}</Link>
            <div className="grid gap-2 py-4">
              <Link href="/request-sample" className="btn btn-outline">{t.sample}</Link>
              <Link href="/get-quote" className="btn btn-solid">{t.quote}</Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
