import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { Icon } from '@/components/Icon';
import { bootstrap, getPage } from '@/lib/api';
import { pageMeta } from '@/lib/seo';

export const generateMetadata = () => pageMeta('contact', '/contact');

export default async function Contact() {
  const [{ content: c }, { site, settings: s }] = await Promise.all([getPage('contact'), bootstrap()]);
  const wa = (s.whatsapp || '').replace(/\D/g, '');
  const rows = [
    s.email && { icon: 'mail', label: c.emailLabel, value: s.email, href: `mailto:${s.email}` },
    wa && { icon: 'phone', label: c.whatsappLabel, value: s.whatsapp, href: `https://wa.me/${wa}` },
    s.address && { icon: 'pin', label: c.addressLabel, value: s.address },
  ].filter(Boolean) as { icon: string; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero crumbs={[{ name: site.footer?.contactTitle, href: '/contact' }]} title={c.headline} intro={c.intro}>
        <Link href="/get-quote" className="btn btn-solid">{site.nav.quote}</Link>
        <Link href="/request-sample" className="btn btn-outline">{site.nav.sample}</Link>
      </PageHero>
      <ul className="wrap grid gap-5 py-12 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <li key={r.label} className="card p-6 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-mint text-green"><Icon name={r.icon} size={26} /></span>
            <h2 className="mt-4 font-sans text-base font-bold">{r.label}</h2>
            <p className="mt-1 break-words">{r.href ? <a className="link" href={r.href}>{r.value}</a> : r.value}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
