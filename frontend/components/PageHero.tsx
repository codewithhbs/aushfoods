import { Breadcrumbs } from './Breadcrumbs';
import { Photo } from './Photo';
import type { Img } from '@/lib/types';

/** The banner every inner page starts with. */
export function PageHero({ crumbs, title, intro, image, creditLabel, children }: {
  crumbs: { name: string; href: string }[]; title: string; intro?: string; image?: Img; creditLabel?: string; children?: React.ReactNode;
}) {
  return (
    <header
      className="relative isolate overflow-hidden border-b border-teal-soft bg-teal text-white"
      style={{ backgroundImage: "url('/aushfood/img/inner/breadcroumb-img.jpg')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(90deg, rgba(20, 31, 18, 0.88) 0%, rgba(20, 31, 18, 0.68) 100%)' }} />
      <Breadcrumbs items={crumbs} dark />
      <div className={`wrap relative grid gap-8 py-10 lg:py-14 ${image?.url ? 'lg:grid-cols-[1.2fr_1fr] lg:items-center' : ''}`}>
        <div>
          <h1 className="page-title font-serif uppercase tracking-tight text-white">{title}</h1>
          {intro && <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/85">{intro}</p>}
          {children && (
            <div className="mt-6 flex flex-wrap gap-3 [&_.btn-solid]:rounded-full [&_.btn-solid]:border-gold [&_.btn-solid]:bg-gold [&_.btn-solid]:text-ink [&_.btn-solid:hover]:border-white [&_.btn-solid:hover]:bg-white [&_.btn-outline]:rounded-full [&_.btn-outline]:border-white/50 [&_.btn-outline]:bg-black/20 [&_.btn-outline]:text-black [&_.btn-outline:hover]:border-white [&_.btn-outline:hover]:bg-white [&_.btn-outline:hover]:text-ink">
              {children}
            </div>
          )}
        </div>
        {image?.url && <Photo image={image} priority sizes="(min-width: 1024px) 45vw, 100vw" creditLabel={creditLabel} className="h-56 lg:h-72 [&>div]:rounded-2xl [&>div]:border-2 [&>div]:border-white/20 [&>div]:shadow-2xl" />}
      </div>
    </header>
  );
}
