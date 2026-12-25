import Link from 'next/link';

/** Link-based pages for server-rendered lists, so every page has its own address. */
export function Pagination({ path, params = {}, page, pages, labels = {} }: {
  path: string; params?: Record<string, string | undefined>; page: number; pages: number; labels?: any;
}) {
  if (pages <= 1) return null;
  const href = (n: number) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v) as [string, string][]);
    if (n > 1) q.set('page', String(n));
    else q.delete('page');
    return q.size ? `${path}?${q}` : path;
  };
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center gap-3">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-outline" rel="prev">{labels.previous || 'Previous'}</Link>}
      <span>{labels.page || 'Page'} {page} / {pages}</span>
      {page < pages && <Link href={href(page + 1)} className="btn btn-outline" rel="next">{labels.next || 'Next'}</Link>}
    </nav>
  );
}
