'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Hero } from '@/lib/hero';
import { Icon } from './Icon';
import { SafeImg } from './SafeImg';

const BG_FALLBACKS = ['/images/ingredients/hero-ingredients-1.jpg', '/images/ingredients/hero-ingredients-2.jpg'];

export function HeroSlider({ hero, preview = false }: { hero: Hero; preview?: boolean }) {
  const slides = hero.slides.filter((s) => s.show !== 'no');
  const [index, setActive] = useState(0);
  const [held, setHeld] = useState(false);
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
  const bgUrl = BG_FALLBACKS[active % BG_FALLBACKS.length];
  const Title = active === 0 && !preview ? 'h1' : 'h2';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative bg-cream px-3 pt-3 sm:px-5"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(active + 1); if (e.key === 'ArrowLeft') go(active - 1); }}
    >
      <div className="relative isolate flex min-h-[78vh] items-center overflow-hidden rounded-[22px] bg-[#141d13] sm:min-h-[calc(100vh-76px)] sm:rounded-[28px]">
        <SafeImg
          key={bgUrl}
          src={bgUrl}
          fallbackSrc={bgUrl}
          alt={s.image?.alt || s.titleTop}
          className="aushfood-kenburns absolute inset-0 -z-20 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: 'linear-gradient(95deg, rgba(16, 26, 15, 0.8) 0%, rgba(16, 26, 15, 0.42) 55%, rgba(16, 26, 15, 0.14) 100%)' }}
        />

        <div key={active} className="wrap rise py-28 sm:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-gold backdrop-blur-sm">
              <Icon name="leaf" size={14} />
              <span>{s.badge || 'Pure • Natural • Export-Verified'}</span>
            </span>
            <Title className="mt-5 font-serif text-[2.4rem] font-bold uppercase leading-[1.03] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-[4.75rem]">
              {s.titleTop}
              {s.titleAccent && <span className="block text-gold">{s.titleAccent}</span>}
            </Title>
            {s.text && <p className="mt-5 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">{s.text}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href={s.href || '/get-quote'}
                className="group inline-flex min-h-13 items-center gap-3 rounded-full bg-gold py-1.5 pl-7 pr-2 text-sm font-extrabold uppercase tracking-wider text-ink shadow-xl transition-all hover:-translate-y-0.5 hover:bg-white"
              >
                <span>{s.button || 'Build Your Spec & Get Bulk Quote'}</span>
                <span className="flex size-10 items-center justify-center rounded-full bg-ink text-white transition-transform group-hover:translate-x-0.5 group-hover:bg-green">
                  <Icon name="arrow" size={17} />
                </span>
              </Link>
              <Link
                href="/request-sample"
                className="group inline-flex min-h-13 items-center gap-2.5 rounded-full border border-white/35 bg-white/12 px-6 text-sm font-bold uppercase tracking-wider text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-white hover:bg-white hover:text-ink"
              >
                <span>Order R&amp;D Lab Sample</span>
                <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>

            {slides.length > 1 && (
              <div className="mt-10 flex items-center gap-3" aria-label="Slide navigation">
                {slides.map((sl, i) => {
                  const isActive = i === active;
                  return (
                    <button
                      key={sl.tab || i}
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Show slide ${i + 1}: ${sl.tab || sl.titleTop}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`group relative h-2.5 cursor-pointer overflow-hidden rounded-full transition-all ${
                        isActive ? 'w-14 bg-white/30' : 'w-2.5 bg-white/45 hover:bg-white/80'
                      }`}
                    >
                      {isActive && (
                        <span
                          key={`${active}-${held}`}
                          className="aushfood-progress absolute inset-0 rounded-full bg-gold"
                          style={{
                            animationDuration: `${seconds || 6}s`,
                            animationPlayState: held || preview ? 'paused' : 'running',
                          }}
                        />
                      )}
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-extrabold tracking-widest text-white/80 tabular-nums">
                  0{active + 1} / 0{slides.length}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Centered Prev/Next Circular Arrows */}
        {slides.length > 1 && (
          <div className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 md:flex lg:right-10">
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => go(active + 1)}
              className="flex size-13 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur-xs transition-colors hover:border-gold hover:bg-gold hover:text-ink"
            >
              <Icon name="arrow" size={18} />
            </button>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => go(active - 1)}
              className="flex size-13 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur-xs transition-colors hover:border-gold hover:bg-gold hover:text-ink"
            >
              <Icon name="arrow" size={18} className="rotate-180" />
            </button>
          </div>
        )}

        {/* Aushfood torn-edge hero line */}
        <img
          src="/aushfood/img/home-1/hero-line.png"
          alt=""
          className="pointer-events-none absolute right-0 bottom-0 left-0 z-10 w-full"
        />
      </div>
    </section>
  );
}
