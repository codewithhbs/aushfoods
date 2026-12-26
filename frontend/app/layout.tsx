import type { Metadata, Viewport } from 'next';
import { Nunito, Signika } from 'next/font/google';
import './globals.css';
import { SITE_URL } from '@/lib/seo';

const serif = Signika({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-serif-face',
  display: 'swap',
});
const sans = Nunito({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans-face',
  display: 'swap',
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
