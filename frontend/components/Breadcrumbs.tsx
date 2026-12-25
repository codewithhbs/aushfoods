import Link from 'next/link';
import { abs } from '@/lib/seo';
import { bootstrap } from '@/lib/api';
import { JsonLd } from './JsonLd';

export async function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  const { site } = await bootstrap();
  const all = [{ name: site.labels?.home || 'Home', href: '/' }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="wrap pt-5 text-sm">
      <ol className="flex flex-wrap gap-x-2 gap-y-1">
        {all.map((c, i) => (
          <li key={c.href} className="flex gap-2">
            {i > 0 && <span aria-hidden="true" className="text-muted">/</span>}
            {i === all.length - 1 ? <span aria-current="page" className="text-muted">{c.name}</span> : <Link href={c.href} className="text-green underline underline-offset-4">{c.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.href) })) }} />
    </nav>
  );
}
