import type { MetadataRoute } from 'next';
import { get } from '@/lib/api';
import { abs } from '@/lib/seo';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = (await get<{ path: string; updatedAt?: string }[]>('/sitemap')) || [];
  return paths.map((p) => ({ url: abs(p.path), lastModified: p.updatedAt }));
}
