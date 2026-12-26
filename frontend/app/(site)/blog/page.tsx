import { PageHero } from '@/components/PageHero';
import { Tile } from '@/components/Tile';
import { Pagination } from '@/components/Pagination';
import { bootstrap, getPage, must } from '@/lib/api';
import { pageMeta } from '@/lib/seo';
import type { Post } from '@/lib/types';

export const generateMetadata = () => pageMeta('blog', '/blog');

export default async function Blog({ searchParams }: { searchParams: Promise<{ page?: string; q?: string; year?: string }> }) {
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 80) : '';
  const year = typeof sp.year === 'string' && /^\d{4}$/.test(sp.year) ? sp.year : '';
  const [all, { content: c }, { site }] = await Promise.all([must<Post[]>('/posts'), getPage('blog'), bootstrap()]);
  const years = [...new Set(all.map((p) => p.publishedAt.slice(0, 4)))];
  const found = all.filter((p) => (!year || p.publishedAt.startsWith(year)) && `${p.title} ${p.excerpt || ''}`.toLowerCase().includes(q.toLowerCase()));
  const pages = Math.max(1, Math.ceil(found.length / 9));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(sp.page)) || 1));
  const posts = found.slice((page - 1) * 9, page * 9);
  return (
    <>
      <PageHero crumbs={[{ name: c.headline, href: '/blog' }]} title={c.headline} intro={c.intro} />
      <div className="wrap py-10 pb-24">
        {all.length > 0 && (
          <form action="/blog" className="card flex flex-wrap items-end gap-3 p-4">
            <label className="label mb-0 min-w-0 flex-1">{site.labels?.search || 'Search'}<input type="search" name="q" defaultValue={q} className="field mt-1" /></label>
            <select name="year" defaultValue={year} aria-label="Year" className="field w-full sm:max-w-40">
              <option value="">All years</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </select>
            <button className="btn btn-solid">{site.labels?.search || 'Search'}</button>
          </form>
        )}
        {posts.length === 0 && <p className="card mt-6 p-8 text-center">{c.empty}</p>}
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => <li key={p.slug}><Tile href={`/blog/${p.slug}`} title={p.title} text={p.excerpt} image={p.image} meta={new Date(p.publishedAt).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })} /></li>)}
        </ul>
        <Pagination path="/blog" params={{ q, year }} page={page} pages={pages} />
      </div>
    </>
  );
}
