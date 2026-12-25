import { NextResponse, type NextRequest } from 'next/server';

const API = process.env.API_URL || 'http://localhost:4000';
let redirects = new Map<string, string>();
let loadedAt = 0;

async function load() {
  if (Date.now() - loadedAt < 30_000) return;
  loadedAt = Date.now();
  try {
    const res = await fetch(`${API}/api/public/redirects`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) redirects = new Map(((await res.json()) as { from: string; to: string }[]).map((r) => [r.from, r.to]));
  } catch {
    // keep the last known list
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith('/admin')) {
    // Only a convenience redirect. The API verifies the token on every request.
    if (pathname !== '/admin/login' && !req.cookies.has('aush_admin')) {
      return NextResponse.redirect(new URL('/admin/login', req.url));
    }
    return NextResponse.next();
  }

  await load();
  const to = redirects.get(pathname);
  if (to) return NextResponse.redirect(new URL(to + search, req.url), 301);
  return NextResponse.next();
}

export const config = { matcher: ['/food-ingredients/:path*', '/industries/:path*', '/blog/:path*', '/shop/:path*', '/admin/:path*'] };
