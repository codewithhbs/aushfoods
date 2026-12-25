import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { SITE_URL } from '@/lib/seo';

const serif = localFont({
  src: [{ path: '../fonts/piazzolla-latin-wght-normal.woff2', weight: '100 900' }],
  variable: '--font-serif-face',
  display: 'swap',
  fallback: ['Georgia', 'serif'],
});
const sans = localFont({
  src: [{ path: '../fonts/hanken-grotesk-latin-wght-normal.woff2', weight: '100 900' }],
  variable: '--font-sans-face',
  display: 'swap',
  fallback: ['system-ui', 'sans-serif'],
});

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };
export const viewport: Viewport = { themeColor: '#ffffff', colorScheme: 'light' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
