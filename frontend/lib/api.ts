import { cache } from 'react';
import { notFound } from 'next/navigation';
import type { Bootstrap, PageDoc } from './types';

const API = process.env.API_URL || 'http://localhost:4000';

/** Cached public data. The backend expires the "content" tag whenever an admin saves. */
export const get = cache(async <T,>(path: string): Promise<T | null> => {
  const res = await fetch(`${API}/api/public${path}`, { next: { revalidate: 300, tags: ['content'] } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
});

/** Shop prices and stock are never cached by Next; the backend caches them in Redis. */
export const fresh = cache(async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${API}/api/public${path}`, { cache: 'no-store' });
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
});

export async function must<T>(path: string): Promise<T> {
  const data = await get<T>(path);
  if (data === null) notFound();
  return data;
}

export const bootstrap = () => must<Bootstrap>('/bootstrap');
export const getPage = (key: string) => must<PageDoc>(`/pages/${key}`);
export const slug = (s: string) => (/^[a-z0-9-]+$/.test(s) ? s : notFound());
