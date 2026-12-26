'use client';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { api } from '@/components/admin/api';
import { resources } from '@/components/admin/resources';

export default function Panel({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  useEffect(() => setOpen(false), [path]);

  // Copies each column heading onto its cells, for the stacked phone layout.
  useEffect(() => {
    const el = main.current!;
    const label = () => el.querySelectorAll('table.sheet').forEach((t) => {
      const heads = [...t.querySelectorAll('thead th')].map((h) => h.textContent || '');
      if (!heads.length) return;
      t.classList.add('stack');
      t.querySelectorAll('tbody tr').forEach((r) => [...r.children].forEach((c, i) => c.setAttribute('data-label', heads[i] || '')));
    });
    label();
    const watch = new MutationObserver(label);
    watch.observe(el, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);

  const [email, setEmail] = useState('');
  useEffect(() => { api<{ email: string }>('/me').then((u) => setEmail(u.email)).catch(() => {}); }, []);

  const entry = (k: string) => [k, resources[k]?.label || k] as [string, string];
  const known = ['products', 'categories', 'pillars', 'industries', 'posts', 'faqs', 'pages'];
  const groups: [string, [string, string, string][]][] = [
    ['Overview', [['dashboard', 'Dashboard', 'grid']]],
    ['Sales & CRM', [['pos', 'Point of sale', 'cart'], ['orders', 'Orders', 'truck'], ['coupons', 'Coupons', 'shield'], ['carts', 'Active carts', 'snack'], ['leads', 'Enquiries', 'mail'], ['users', 'Customers', 'user']]],
    ['Catalogue', ['products', 'categories', 'pillars', 'industries'].filter((k) => resources[k]).map((k) => [...entry(k), 'box'] as [string, string, string])],
    ['Content', [['slider', 'Hero slider', 'drop'] as [string, string, string], ...[...['posts', 'faqs', 'pages'].filter((k) => resources[k]), ...Object.keys(resources).filter((k) => !known.includes(k))].map((k) => [...entry(k), 'leaf'] as [string, string, string])]],
    ['System', [['settings', 'Settings', 'shield']]],
  ];
  const current = groups.flatMap((g) => g[1]).find(([k]) => path === `/admin/${k}` || path.startsWith(`/admin/${k}/`));
  const signOut = async () => { await api('/logout', 'POST'); window.location.assign('/admin/login'); };

  return (
    <div className="admin min-h-dvh bg-[#f5f7f2] lg:grid lg:grid-cols-[16.25rem_minmax(0,1fr)]">
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/50 backdrop-blur-[1px] lg:hidden" onClick={() => setOpen(false)} />}

      <nav
        aria-label="Admin"
        className={`print:hidden fixed inset-y-0 left-0 z-40 flex w-68 flex-col overflow-y-auto border-r border-white/10 bg-[#0b2b0f] p-3.5 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full max-lg:invisible'} transition-transform`}
      >
        <div className="mb-2 flex items-center justify-between gap-2 px-1 pt-1">
          <Link href="/admin/dashboard" className="flex flex-1 items-center gap-2.5 rounded-xl bg-white px-3 py-2 shadow-sm">
            <Image src="/brand/logo.png" alt="Aushfoods" width={160} height={105} className="h-8 w-auto object-contain" />
          </Link>
        </div>
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-gold">Admin Console</span>
          <span className="size-2 rounded-full bg-[#3be044]" title="System online" />
        </div>

        <div className="flex-1 space-y-4">
          {groups.map(([title, links]) => links.length > 0 && (
            <div key={title}>
              <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-white/45">{title}</p>
              <ul className="space-y-0.5">
                {links.map(([k, label, icon]) => (
                  <li key={k}>
                    <Link
                      href={`/admin/${k}`}
                      aria-current={current?.[0] === k ? 'page' : undefined}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-[0.875rem] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-gold aria-[current=page]:bg-green aria-[current=page]:font-semibold aria-[current=page]:text-white aria-[current=page]:shadow-sm"
                    >
                      <Icon name={icon} size={17} className="opacity-85" />
                      <span className="truncate">{label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-white/10 pt-3">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <span>Open Storefront</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </nav>

      <div className="flex min-w-0 flex-col">
        <header className="print:hidden sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#e3e8de] bg-white/95 px-4 backdrop-blur md:px-8">
          <button
            type="button"
            aria-label="Toggle menu"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-line bg-white text-ink hover:bg-tint lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Icon name="menu" size={20} />
          </button>

          <div className="min-w-0">
            <p className="truncate text-base font-extrabold tracking-tight text-ink">{current?.[1] || 'Admin'}</p>
          </div>

          <div className="ml-auto flex items-center gap-3 text-sm">
            <Link href="/admin/pos" className="hidden items-center gap-1.5 rounded-lg border border-green/30 bg-mint px-3 py-1.5 text-xs font-bold text-green-deep transition-colors hover:bg-leaf sm:inline-flex">
              <Icon name="cart" size={14} /> POS Billing
            </Link>
            <a href="/" target="_blank" rel="noopener" className="hidden rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-muted transition-colors hover:border-green hover:text-green sm:inline-flex">
              View site ↗
            </a>
            {email && (
              <span className="hidden items-center gap-2 rounded-full border border-[#e3e8de] bg-[#f8faf6] py-1 pl-1 pr-3 md:flex">
                <span className="flex size-7 items-center justify-center rounded-full bg-green text-xs font-bold text-white uppercase">{email[0]}</span>
                <span className="max-w-44 truncate text-xs font-medium text-ink">{email}</span>
              </span>
            )}
            <button
              type="button"
              onClick={signOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-chili/20 bg-chili/5 px-3 py-1.5 text-xs font-bold text-chili transition-colors hover:bg-chili hover:text-white"
            >
              <Icon name="out" size={14} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main ref={main} className="admin-main min-w-0 flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
