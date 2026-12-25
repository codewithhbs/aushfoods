import Image from 'next/image';
import Link from 'next/link';
import { inr, type ShopItem } from '@/lib/types';
import { QuickAdd } from './QuickAdd';
import { WishButton } from './WishButton';

export function ProductCard({ p, t, from, outOfStock }: { p: ShopItem; t: any; from: string; outOfStock: string }) {
  const mrp = p.packs[0]?.mrp;
  const off = mrp && mrp > p.fromPrice ? Math.round((1 - p.fromPrice / mrp) * 100) : 0;
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition hover:border-green hover:shadow-lg">
      <div className="relative">
        <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden="true" className="relative block aspect-square bg-mint">
          {p.image?.url && <Image src={p.image.url} alt="" fill sizes="(min-width: 768px) 25vw, 48vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
        </Link>
        <span className="absolute top-2 left-2 flex flex-col items-start gap-1">
          {off > 0 && <span className="rounded-full bg-chili px-2.5 py-0.5 text-xs font-bold text-white">{off}% off</span>}
          {!p.inStock && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-white">{outOfStock}</span>}
        </span>
        <WishButton slug={p.slug} name={p.name} className="absolute! top-2 right-2" />
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <p className="line-clamp-1 text-xs font-semibold text-green">{p.category}</p>
        <h3 className="mt-1 font-sans text-[0.9375rem] font-bold leading-snug sm:text-base"><Link href={`/shop/${p.slug}`} className="hover:text-green">{p.name}</Link></h3>
        <p className="mt-auto pt-2 text-lg font-extrabold">
          {p.packs.length > 1 && <span className="text-xs font-normal text-muted">{from} </span>}{inr(p.fromPrice)}
          {off > 0 && <s className="ml-2 text-sm font-normal text-muted">{inr(mrp!)}</s>}
        </p>
        <QuickAdd packs={p.packs} href={`/shop/${p.slug}`} name={p.name} t={{ ...t, outOfStock }} />
      </div>
    </article>
  );
}
