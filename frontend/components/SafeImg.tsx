'use client';
import { useEffect, useRef, useState } from 'react';

type Props = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc: string;
};

/** Renders an image and reliably falls back to a local asset — including when SSR errors before hydration. */
export function SafeImg({ src, fallbackSrc, alt = '', loading = 'lazy', decoding = 'async', ...rest }: Props) {
  const initial = typeof src === 'string' && src.trim() ? src : fallbackSrc;
  const [imgSrc, setImgSrc] = useState(initial);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const next = typeof src === 'string' && src.trim() ? src : fallbackSrc;
    setImgSrc(next);
    setLoaded(false);
  }, [src, fallbackSrc]);

  useEffect(() => {
    const el = imgRef.current;
    if (!el) return;
    if (el.complete) {
      if (el.naturalWidth === 0 && imgSrc !== fallbackSrc) {
        setImgSrc(fallbackSrc);
      } else if (el.naturalWidth > 0) {
        setLoaded(true);
      }
    }
  }, [imgSrc, fallbackSrc]);

  return (
    <img
      {...rest}
      ref={imgRef}
      src={imgSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setLoaded(true);
        }
      }}
      style={{
        ...rest.style,
        opacity: loaded ? 1 : 0,
        transition: 'opacity 0.28s ease-out',
      }}
    />
  );
}
