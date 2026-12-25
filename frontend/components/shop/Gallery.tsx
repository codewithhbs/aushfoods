'use client';
import Image from 'next/image';
import { useState } from 'react';
import type { Img } from '@/lib/types';
import { Icon } from '../Icon';

export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [n, setN] = useState(0);
  const image = images[n] || images[0];
  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-mint">
        {image?.url ? <Image src={image.url} alt={image.alt || name} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" /> : <Icon name="leaf" size={80} className="absolute inset-0 m-auto text-leaf" />}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((i, k) => (
            <li key={i.url}>
              <button type="button" aria-label={`Photo ${k + 1}`} aria-pressed={k === n} onClick={() => setN(k)} className={`relative block size-20 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 ${k === n ? 'border-green' : 'border-line'}`}>
                <Image src={i.url!} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
