'use client';
import { useState } from 'react';

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc: string;
};

/** Renders an image and automatically falls back to a verified local asset if the primary URL fails to load. */
export function SafeImg({ src, fallbackSrc, alt = '', ...rest }: Props) {
  const initial = typeof src === 'string' && src.trim() ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(initial);

  return (
    <img
      {...rest}
      src={imgSrc}
      alt={alt}
      onError={() => {
        if (imgSrc !== fallbackSrc) setImgSrc(fallbackSrc);
      }}
    />
  );
}
