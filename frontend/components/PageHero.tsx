import { Breadcrumbs } from './Breadcrumbs';
import { Photo } from './Photo';
import type { Img } from '@/lib/types';

/** The banner every inner page starts with. */
export function PageHero({ crumbs, title, intro, image, creditLabel, children }: {
  crumbs: { name: string; href: string }[]; title: string; intro?: string; image?: Img; creditLabel?: string; children?: React.ReactNode;
}) {
  return (
    <header className="relative overflow-hidden border-b border-teal-soft bg-teal text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-green/15 blur-3xl" />
      <Breadcrumbs items={crumbs} dark />
      <div className={`wrap relative grid gap-8 py-8 lg:py-12 ${image?.url ? 'lg:grid-cols-[1.2fr_1fr] lg:items-center' : ''}`}>
        <div>
          <h1 className="page-title text-white">{title}</h1>
          {intro && <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/80">{intro}</p>}
          {children && (
            <div className="mt-6 flex flex-wrap gap-3 [&_.btn-outline]:border-white/35 [&_.btn-outline]:bg-transparent [&_.btn-outline]:text-white [&_.btn-outline:hover]:border-white [&_.btn-outline:hover]:bg-white [&_.btn-outline:hover]:text-teal">
              {children}
            </div>
          )}
        </div>
        {image?.url && <Photo image={image} priority sizes="(min-width: 1024px) 45vw, 100vw" creditLabel={creditLabel} className="h-56 lg:h-72 [&>div]:rounded-xl [&>div]:border-2 [&>div]:border-white/15 [&>div]:shadow-2xl" />}
      </div>
    </header>
  );
}
