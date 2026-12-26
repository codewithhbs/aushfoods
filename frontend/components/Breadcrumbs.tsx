import Link from 'next/link';
import { abs } from '@/lib/seo';
import { bootstrap } from '@/lib/api';
import { JsonLd } from './JsonLd';

export async function Breadcrumbs({ items, dark = false }: { items: { name: string; href: string }[]; dark?: boolean }) {
  const { site } = await bootstrap();
  const all = [{ name: site.labels?.home || 'Home', href: '/' }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="wrap pt-5 text-sm">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {all.map((c, i) => (
          <li key={c.href} className="flex gap-2">
            {i > 0 && <span aria-hidden="true" className={dark ? 'text-white/40' : 'text-muted'}>|</span>}
            {i === all.length - 1 ? (
              <span aria-current="page" className={dark ? 'font-semibold text-gold' : 'text-muted'}>{c.name}</span>
            ) : (
              <Link href={c.href} className={dark ? 'text-white/80 hover:text-white hover:underline underline-offset-4' : 'text-green underline underline-offset-4'}>{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.href) })) }} />
    </nav>
  );
}
