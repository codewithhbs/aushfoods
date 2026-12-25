import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Admin | Aushfoods', robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="text-[0.9375rem] [&_h1]:font-sans [&_h2]:font-sans">{children}</div>;
}
