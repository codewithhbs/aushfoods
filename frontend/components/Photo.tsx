import Image from 'next/image';
import type { Img } from '@/lib/types';

/** A cropped photograph. Credits are listed on /image-credits. Renders nothing without a URL. */
export function Photo({ image, sizes, priority, className = '', alt }: {
  image?: Img; sizes: string; priority?: boolean; className?: string; alt?: string; creditLabel?: string;
}) {
  if (!image?.url) return null;
  return (
    <figure className={`flex min-w-0 flex-col ${className}`}>
      <div className="relative min-h-0 flex-1 overflow-hidden bg-tint">
        <Image src={image.url} alt={image.alt || alt || ''} fill sizes={sizes} priority={priority} className="object-cover object-top" />
      </div>
    </figure>
  );
}
