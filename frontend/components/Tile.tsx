import Image from 'next/image';
import Link from 'next/link';
import type { Img } from '@/lib/types';
import { Icon } from './Icon';

/** Picture card used for pillars, categories, industries and articles. */
export function Tile({ href, title, text, meta, image }: { href: string; title: string; text?: string; meta?: string; image?: Img }) {
  return (
    <Link href={href} className="card group flex h-full flex-col overflow-hidden">
      <div className="relative h-48 bg-cream">
        {image?.url ? <Image src={image.url} alt={image.alt || ''} fill sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          : <Icon name="leaf" size={48} className="absolute inset-0 m-auto text-leaf" />}
      </div>
      <div className="flex flex-1 flex-col p-5">
        {meta && <p className="text-xs font-extrabold uppercase tracking-wider text-green">{meta}</p>}
        <h2 className="mt-1 font-sans text-lg font-extrabold leading-snug text-teal group-hover:text-green">{title}</h2>
        {text && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{text}</p>}
        <span className="mt-auto flex size-9 items-center justify-center self-end rounded-md bg-mint text-teal transition-colors group-hover:bg-teal group-hover:text-white"><Icon name="arrow" size={18} /></span>
      </div>
    </Link>
  );
}
