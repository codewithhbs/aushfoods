'use client';
import { useEffect, useState } from 'react';
import { Icon } from './Icon';

export interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
  avatar: string;
}

export function TestimonialsCarousel({ items }: { items: TestimonialItem[] }) {
  const [active, setActive] = useState(1 % Math.max(1, items.length));
  const [paused, setPaused] = useState(false);

  const count = items.length;
  const go = (n: number) => setActive((n + count) % count);

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) return null;

  // Show 3 cards on desktop centered around the active index (prev, active, next)
  const visible =
    count >= 3
      ? [
          { item: items[(active - 1 + count) % count], slot: 'left' as const },
          { item: items[active], slot: 'center' as const },
          { item: items[(active + 1) % count], slot: 'right' as const },
        ]
      : items.map((item, i) => ({ item, slot: i === active ? ('center' as const) : ('left' as const) }));

  return (
    <div
      className="relative mt-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1);
        if (e.key === 'ArrowLeft') go(active - 1);
      }}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Customer testimonials"
    >
      <div className="mx-auto grid max-w-6xl items-start gap-x-7 gap-y-14 md:grid-cols-3 md:gap-y-10">
        {visible.map(({ item, slot }) => {
          const isCenter = slot === 'center';
          return (
            <article
              key={`${slot}-${item.name}`}
              className={`flex flex-col items-center text-center transition-all duration-500 ${
                isCenter ? 'md:mt-10' : 'hidden md:flex'
              }`}
            >
              <div
                className={`relative w-full rounded-[24px] px-7 pb-14 pt-9 transition-all duration-500 ${
                  isCenter
                    ? 'bg-[#005226] text-white shadow-xl'
                    : 'border border-[#dcdcd3] bg-white text-ink shadow-xs hover:border-green/60'
                }`}
              >
                <p
                  aria-hidden="true"
                  className={`font-serif text-6xl font-bold leading-none ${isCenter ? 'text-gold' : 'text-green'}`}
                >
                  ”
                </p>
                <p className={`mt-2 min-h-[5.5rem] text-base font-bold leading-relaxed ${isCenter ? 'text-white' : 'text-ink'}`}>
                  {item.quote}
                </p>
                <p className="mt-5 text-sm tracking-[0.2em] text-gold" aria-hidden="true">
                  ★★★★★
                </p>

                <img
                  src={item.avatar}
                  alt={item.name}
                  className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 rounded-full border-4 border-white object-cover object-top shadow-md"
                />
              </div>
              <div className="mt-10">
                <p className="font-serif text-base font-bold text-ink">{item.name}</p>
                <p className="text-xs font-medium text-muted">{item.role}</p>
              </div>
            </article>
          );
        })}
      </div>

      {/* Carousel Controls */}
      {count > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={() => go(active - 1)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink shadow-xs transition-colors hover:border-green hover:bg-green hover:text-white"
          >
            <Icon name="arrow" size={16} className="rotate-180" />
          </button>

          <div className="flex items-center gap-2" role="tablist" aria-label="Choose testimonial">
            {items.map((it, i) => (
              <button
                key={it.name + i}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-label={`Show testimonial from ${it.name}`}
                onClick={() => setActive(i)}
                className={`h-2.5 cursor-pointer rounded-full transition-all ${
                  i === active ? 'w-8 bg-green' : 'w-2.5 bg-line hover:bg-green/50'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            aria-label="Next testimonial"
            onClick={() => go(active + 1)}
            className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink shadow-xs transition-colors hover:border-green hover:bg-green hover:text-white"
          >
            <Icon name="arrow" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
