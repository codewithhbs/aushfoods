'use client';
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
  const known = ['products', 'packs', 'categories', 'pillars', 'industries', 'posts', 'faqs', 'pages'];
  const groups: [string, [string, string, string][]][] = [
    ['Overview', [['dashboard', 'Dashboard', 'globe']]],
    ['Sales', [['pos', 'Point of sale', 'cart'], ['orders', 'Orders', 'truck'], ['carts', 'Carts', 'snack'], ['leads', 'Enquiries', 'mail'], ['users', 'Customers', 'user']]],
    ['Catalogue', ['products', 'packs', 'categories', 'pillars', 'industries'].filter((k) => resources[k]).map((k) => [...entry(k), 'leaf'] as [string, string, string])],
    ['Content', [['slider', 'Hero slider', 'drop'] as [string, string, string], ...[...['posts', 'faqs', 'pages'].filter((k) => resources[k]), ...Object.keys(resources).filter((k) => !known.includes(k))].map((k) => [...entry(k), 'drop'] as [string, string, string])]],
    ['System', [['settings', 'Settings', 'shield']]],
  ];
  const current = groups.flatMap((g) => g[1]).find(([k]) => path === `/admin/${k}` || path.startsWith(`/admin/${k}/`));
  const signOut = async () => { await api('/logout', 'POST'); window.location.assign('/admin/login'); };

  return (
    <div className="admin min-h-dvh bg-[#f3f5f1] lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}
      <nav aria-label="Admin" className={`print:hidden fixed inset-y-0 left-0 z-40 w-64 overflow-y-auto bg-[#0f3d14] p-3 text-white lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full max-lg:invisible'} transition-transform`}>
        <p className="px-3 py-3 font-serif text-xl font-semibold">Aushfoods <span className="text-gold">Admin</span></p>
        {groups.map(([title, links]) => links.length > 0 && (
          <div key={title} className="mt-3">
            <p className="px-3 pb-1 text-xs font-semibold text-white/60">{title}</p>
            <ul>
              {links.map(([k, label, icon]) => (
                <li key={k}>
                  <Link href={`/admin/${k}`} aria-current={current?.[0] === k ? 'page' : undefined} className="flex items-center gap-3 rounded-lg px-3 py-2 text-[0.9375rem] hover:bg-white/10 focus-visible:outline-gold aria-[current=page]:bg-green aria-[current=page]:font-semibold">
                    <Icon name={icon} size={18} />{label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="min-w-0">
        <header className="print:hidden sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-white px-4 md:px-8">
          <button type="button" className="btn btn-outline px-3! lg:hidden" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
          <p className="truncate font-bold">{current?.[1]}</p>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <a href="/" target="_blank" className="link whitespace-nowrap">View site</a>
            {email && <span className="hidden items-center gap-2 md:flex"><span className="flex size-8 items-center justify-center rounded-full bg-green font-bold text-white uppercase">{email[0]}</span>{email}</span>}
            <button type="button" className="cursor-pointer whitespace-nowrap font-semibold text-chili" onClick={signOut}>Sign out</button>
          </div>
        </header>
        <main ref={main} className="admin-main min-w-0 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
