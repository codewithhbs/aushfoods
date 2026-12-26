import Link from 'next/link';
import { getPage } from '@/lib/api';
import { PageHero } from './PageHero';
import { Markdown } from './Markdown';

const LINKS = [['/privacy-policy', 'Privacy policy'], ['/terms', 'Terms'], ['/refund-policy', 'Refund & returns'], ['/cancellation-policy', 'Cancellation'], ['/shipping-policy', 'Shipping & delivery'], ['/disclaimer', 'Disclaimer'], ['/cookie-policy', 'Cookie policy']];

export async function LegalPage({ pageKey, path }: { pageKey: string; path: string }) {
  const { content: c } = await getPage(pageKey);
  return (
    <>
      <PageHero crumbs={[{ name: c.headline, href: path }]} title={c.headline} />
      <div className="bg-cream py-10 pb-24">
        <div className="wrap grid grid-cols-1 items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
          <nav aria-label="Policies" className="card min-w-0 p-3 lg:sticky lg:top-28">
            <p className="mb-2 px-3 text-xs font-extrabold uppercase tracking-wider text-muted">Legal &amp; Policies</p>
            <ul className="flex gap-1 overflow-x-auto lg:block">
              {LINKS.map(([href, label]) => (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={href === path ? 'page' : undefined}
                    className="block rounded-lg px-3.5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-mint hover:text-green aria-[current=page]:bg-green aria-[current=page]:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <article className="card min-w-0 p-6 sm:p-10"><Markdown source={c.body} /></article>
        </div>
      </div>
    </>
  );
}
