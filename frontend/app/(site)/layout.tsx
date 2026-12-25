import type { Metadata } from 'next';
import { SiteShell } from '@/components/SiteShell';
import { bootstrap } from '@/lib/api';

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await bootstrap();
  return settings.searchConsole ? { verification: { google: settings.searchConsole } } : {};
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
