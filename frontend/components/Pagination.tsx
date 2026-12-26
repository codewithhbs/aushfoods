import Link from 'next/link';

/** Builds compact page number list like [1, '...', 4, 5, 6, '...', 12]. */
function pageRange(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | '...')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) out.push('...');
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push('...');
  out.push(total);
  return out;
}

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
  const items = pageRange(page, pages);
  const pill =
    'inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-bold transition-all';

  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          rel="prev"
          className={`${pill} gap-1.5 border-line bg-white px-4 text-ink hover:border-green hover:bg-mint hover:text-green-deep`}
        >
          <span aria-hidden="true">←</span>
          <span>{labels.previous || 'Prev'}</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${pill} gap-1.5 border-line/70 bg-cream/60 px-4 text-muted/60 cursor-not-allowed`}
        >
          <span aria-hidden="true">←</span>
          <span>{labels.previous || 'Prev'}</span>
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {items.map((n, idx) =>
          n === '...' ? (
            <span key={`e-${idx}`} className="px-1.5 text-sm font-bold text-muted" aria-hidden="true">
              …
            </span>
          ) : n === page ? (
            <span
              key={n}
              aria-current="page"
              className={`${pill} border-green bg-green text-white shadow-sm tabular-nums`}
            >
              {n}
            </span>
          ) : (
            <Link
              key={n}
              href={href(n)}
              className={`${pill} border-line bg-white text-ink tabular-nums hover:border-green hover:bg-mint hover:text-green-deep`}
            >
              {n}
            </Link>
          ),
        )}
      </div>

      {page < pages ? (
        <Link
          href={href(page + 1)}
          rel="next"
          className={`${pill} gap-1.5 border-line bg-white px-4 text-ink hover:border-green hover:bg-mint hover:text-green-deep`}
        >
          <span>{labels.next || 'Next'}</span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className={`${pill} gap-1.5 border-line/70 bg-cream/60 px-4 text-muted/60 cursor-not-allowed`}
        >
          <span>{labels.next || 'Next'}</span>
          <span aria-hidden="true">→</span>
        </span>
      )}
    </nav>
  );
}
