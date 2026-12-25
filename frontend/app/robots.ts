import type { MetadataRoute } from 'next';
import { abs } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/internal/', '/cart', '/login', '/account'] }, sitemap: abs('/sitemap.xml') };
}
