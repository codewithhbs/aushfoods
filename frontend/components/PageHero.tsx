import { Breadcrumbs } from './Breadcrumbs';
import { Photo } from './Photo';
import type { Img } from '@/lib/types';

/** The banner every inner page starts with. */
export function PageHero({ crumbs, title, intro, image, creditLabel, children }: {
  crumbs: { name: string; href: string }[]; title: string; intro?: string; image?: Img; creditLabel?: string; children?: React.ReactNode;
}) {
  return (
    <header className="border-b border-leaf bg-gradient-to-br from-mint via-mint to-white">
      <Breadcrumbs items={crumbs} />
      <div className={`wrap grid gap-8 py-8 lg:py-10 ${image?.url ? 'lg:grid-cols-[1.2fr_1fr] lg:items-center' : ''}`}>
        <div>
          <h1 className="page-title">{title}</h1>
          {intro && <p className="lead mt-3">{intro}</p>}
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
        {image?.url && <Photo image={image} priority sizes="(min-width: 1024px) 45vw, 100vw" creditLabel={creditLabel} className="h-56 lg:h-72 [&>div]:rounded-2xl [&>div]:shadow-lg" />}
      </div>
    </header>
  );
}
