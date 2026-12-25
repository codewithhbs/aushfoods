import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { JsonLd } from '@/components/JsonLd';
import { Markdown } from '@/components/Markdown';
import { Photo } from '@/components/Photo';
import { bootstrap, getPage, must, slug } from '@/lib/api';
import { abs, meta } from '@/lib/seo';
import type { Post } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 300;
export const generateStaticParams = () => [];

const load = async (params: Props['params']) => must<Post>(`/posts/${slug((await params).slug)}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  return meta(`/blog/${p.slug}`, p.seo, { title: p.title, description: p.excerpt, image: p.image?.url });
}

export default async function BlogPost({ params }: Props) {
  const [p, blog, { site, settings }] = await Promise.all([load(params), getPage('blog'), bootstrap()]);
  return (
    <>
      <Breadcrumbs items={[{ name: blog.content.headline, href: '/blog' }, { name: p.title, href: `/blog/${p.slug}` }]} />
      <article className="wrap card my-6 mb-20 max-w-3xl! py-8">
        <h1 className="page-title">{p.title}</h1>
        <p className="mt-3 text-muted">
          <time dateTime={p.publishedAt}>{new Date(p.publishedAt).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'Asia/Kolkata' })}</time>
          {p.author && `, ${p.author}`}
        </p>
        <Photo image={p.image} priority sizes="(min-width: 768px) 48rem, 100vw" creditLabel={site.labels?.photo} className="my-8 h-80" />
        <div className="mt-8"><Markdown source={p.body} /></div>
      </article>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt, image: p.image?.url ? abs(p.image.url) : undefined, datePublished: p.publishedAt, dateModified: p.updatedAt, author: { '@type': p.author ? 'Person' : 'Organization', name: p.author || settings.siteName }, publisher: { '@type': 'Organization', name: settings.siteName }, mainEntityOfPage: abs(`/blog/${p.slug}`) }} />
    </>
  );
}
