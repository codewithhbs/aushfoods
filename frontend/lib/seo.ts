import type { Metadata } from 'next';
import { bootstrap, getPage } from './api';
import type { Seo } from './types';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://aushfoods.com').replace(/\/$/, '');
export const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path}`);

export async function meta(path: string, seo: Seo | undefined, fallback: { title: string; description?: string; image?: string }): Promise<Metadata> {
  const { settings } = await bootstrap();
  const title = seo?.title || fallback.title;
  const description = seo?.description || fallback.description || undefined;
  const image = abs(seo?.ogImage || fallback.image || settings.defaultOgImage || '/brand/logo.png');
  const full = `${title} | ${settings.siteName}`;
  return {
    title: { absolute: full },
    description,
    alternates: { canonical: abs(path) },
    openGraph: { title: full, description, url: abs(path), siteName: settings.siteName, type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title: full, description, images: [image] },
    robots: seo?.noindex ? { index: false, follow: true } : undefined,
  };
}

export async function pageMeta(key: string, path: string) {
  const page = await getPage(key);
  return meta(path, page.seo, { title: page.content?.headline || page.title });
}
