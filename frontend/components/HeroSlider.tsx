'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Hero } from '@/lib/hero';
import { Icon } from './Icon';

const SPOTS = ['left-0 top-[6%] w-[24%]', 'right-0 top-[12%] w-[27%]', 'left-[4%] bottom-[6%] w-[22%]', 'right-[6%] bottom-0 w-[20%]'];

/** Home hero: one coloured scene per slide, with picture tabs, arrows and dots. All content comes from Admin > Hero slider. */
export function HeroSlider({ hero, preview = false }: { hero: Hero; preview?: boolean }) {
  const slides = hero.slides.filter((s) => s.show !== 'no');
  const [index, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const x = useRef<number | null>(null);
  const active = Math.min(index, Math.max(0, slides.length - 1));
  const go = (n: number) => setActive((n + slides.length) % slides.length);
  const seconds = Math.max(0, Number(hero.seconds) || 0);

  useEffect(() => {
    if (preview || held || !seconds || slides.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => go(active + 1), seconds * 1000);
    return () => clearTimeout(t);
  });

  const s = slides[active];
  if (!s) return null;
  const image = s.image?.url ? s.image : undefined;
  const Title = active === 0 && !preview ? 'h1' : 'h2';

  return (
    <section
      aria-roledescription="carousel" aria-label="Highlights"
      className="@container relative isolate overflow-hidden border-b border-line bg-gradient-to-br from-cream via-white to-mint"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(active + 1); if (e.key === 'ArrowLeft') go(active - 1); }}
      onTouchStart={(e) => { x.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (x.current === null) return; const d = e.changedTouches[0].clientX - x.current; if (Math.abs(d) > 50) go(active + (d < 0 ? 1 : -1)); x.current = null; }}
    >
      <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-green/6 blur-2xl" />

      <div key={active} className="wrap grid grid-cols-1 items-center gap-6 pt-8 pb-4 @3xl:min-h-[29rem] @3xl:grid-cols-2 @5xl:px-16">
        <div className="rise text-center @3xl:text-left">
          {s.badge && (
            <p className="inline-flex items-center gap-2 rounded-md border border-green/20 bg-white px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider text-green-deep shadow-xs">
              <Icon name="leaf" size={14} className="text-green" />{s.badge}
            </p>
          )}
          <Title className="mt-4 font-sans! text-[2.35rem] leading-[1.06] font-extrabold tracking-tight text-teal @3xl:text-5xl @5xl:text-[3.5rem]">
            {s.titleTop}
            {s.titleAccent && <span className="block text-green">{s.titleAccent}</span>}
          </Title>
          {s.text && <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-muted @3xl:mx-0 @3xl:text-lg">{s.text}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 @3xl:justify-start">
            {s.button && (
              <Link href={s.href || '/'} className="inline-flex min-h-12 items-center gap-2.5 rounded-md bg-teal px-7 text-sm font-bold uppercase tracking-wider text-white shadow-md transition-colors hover:bg-green">
                {s.button}<Icon name="arrow" size={17} />
              </Link>
            )}
            <Link href="/get-quote" className="inline-flex min-h-12 items-center gap-2 rounded-md border border-teal/25 bg-white px-6 text-sm font-bold uppercase tracking-wider text-teal transition-colors hover:border-teal hover:bg-teal hover:text-white">
              Get Bulk Quote
            </Link>
          </div>
          {s.features.length > 0 && (
            <ul className="mt-6 flex justify-center divide-x divide-line @3xl:justify-start">
              {s.features.filter((f) => f.text).map((f) => (
                <li key={f.text} className="flex w-28 min-w-0 flex-col items-center gap-1 px-2 text-center text-xs font-semibold leading-tight text-teal @3xl:items-start @3xl:text-left">
                  <span className="text-green"><Icon name={f.icon} size={18} /></span>
                  {f.text}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rise relative mx-auto h-72 w-full max-w-[34rem] @3xl:h-[26rem]">
          {s.style === 'cutout' && image ? (
            // Multiply lets a white photo background melt into the light backdrop.
            <Image src={image.url!} alt={image.alt || ''} fill priority={active === 0} sizes="(min-width: 768px) 45vw, 90vw" className="object-contain p-[9%] mix-blend-multiply" />
          ) : s.style === 'circle' && image ? (
            <div className="absolute inset-0 m-auto aspect-square max-h-full overflow-hidden rounded-full border-8 border-white shadow-[0_16px_40px_rgb(7_28_31/0.14)]">
              <Image src={image.url!} alt={image.alt || ''} fill priority={active === 0} sizes="(min-width: 768px) 30rem, 18rem" className="object-cover" />
            </div>
          ) : image ? (
            <div className="absolute inset-[7%] overflow-hidden rounded-2xl border-[6px] border-white shadow-[0_16px_40px_rgb(7_28_31/0.14)]">
              <Image src={image.url!} alt={image.alt || ''} fill priority={active === 0} sizes="(min-width: 768px) 30rem, 90vw" className="object-cover" />
            </div>
          ) : null}
          {s.decorations.filter((d) => d.url).slice(0, 4).map((d, i) => (
            <div key={`${d.url}${i}`} className={`hero-float absolute z-10 aspect-square overflow-hidden rounded-full border-4 border-white bg-white shadow-lg ${SPOTS[i]}`} style={{ animationDelay: `${i * -1.3}s` }}>
              <Image src={d.url!} alt="" fill sizes="140px" className="object-cover" />
            </div>
          ))}
        </div>
      </div>

      {slides.length > 1 && (
        <div className="wrap relative pb-4">
          <div className="mx-auto flex w-fit max-w-full gap-1.5 overflow-x-auto rounded-xl border border-line bg-white p-1.5 shadow-md">
            {slides.map((sl, i) => (
              <button key={i} type="button" onClick={() => go(i)} aria-current={i === active}
                className={`flex w-24 shrink-0 cursor-pointer flex-col items-center gap-1 rounded-lg px-2 py-2 text-xs leading-tight font-bold transition-colors @3xl:w-32 ${i === active ? 'bg-teal text-white' : 'text-teal hover:bg-cream'}`}
                >
                <span className="relative block size-10 overflow-hidden rounded-full border border-line bg-mint @3xl:size-11">
                  {sl.tabImage?.url && <Image src={sl.tabImage.url} alt="" fill sizes="48px" className="object-cover" />}
                </span>
                {sl.tab}
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex justify-center">
            {slides.map((sl, i) => (
              <button key={i} type="button" onClick={() => go(i)} aria-label={`Slide ${i + 1}: ${sl.tab}`} aria-current={i === active} className="flex size-6 cursor-pointer items-center justify-center">
                <span className={`block size-2 rounded-full transition-all ${i === active ? 'w-5 bg-teal' : 'bg-teal/20'}`} />
              </button>
            ))}
          </div>
        </div>
      )}

      {slides.length > 1 && ([['left-3', -1, 'Previous slide', 'rotate-180'], ['right-3', 1, 'Next slide', '']] as const).map(([side, step, label, turn]) => (
        <button key={label} type="button" aria-label={label} onClick={() => go(active + step)} className={`absolute top-[42%] ${side} z-20 hidden size-11 cursor-pointer items-center justify-center rounded-md border border-line bg-white text-teal shadow-md transition-colors hover:bg-teal hover:text-white @5xl:flex`}>
          <Icon name="arrow" size={18} className={turn} />
        </button>
      ))}

    </section>
  );
}
