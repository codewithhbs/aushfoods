const paths: Record<string, string> = {
  leaf: 'M5 21c0-9 5-15 15-17 0 10-5 15-12 15M5 21c2-5 5-8 10-11',
  shield: 'M12 3l8 3v5c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10V6zM8.500 12l2.500 2.500 4.500-5',
  globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  hands: 'M3 8l4-2 4 2 2-1 4-1 4 2v7l-3 1-5 4-3-2-3 0-4-3zM11 8l-3 4c1 2 3 1 4-1l5 5',
  search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L21 21',
  truck: 'M2 6h11v10H2zM13 10h5l3 3v3h-8M6 16a2 2 0 1 0 .01 0M17 16a2 2 0 1 0 .01 0',
  cart: 'M3 4h2l2.500 11h11l2-8H6M9 19a1 1 0 1 0 .01 0M17 19a1 1 0 1 0 .01 0',
  user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-5 15-5 16 0',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  phone: 'M5 4h4l2 5-2.500 1.500c1 2.500 2.500 4 5 5L15 13l5 2v4c0 1-1 2-2 2C10 20 4 14 3 6c0-1 1-2 2-2z',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  pin: 'M12 21c5-5 7-8 7-11a7 7 0 0 0-14 0c0 3 2 6 7 11zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  capsule: 'M7 17a4.200 4.200 0 0 1 0-6l4-4a4.200 4.200 0 0 1 6 6l-4 4a4.200 4.200 0 0 1-6 0zM9 9l6 6',
  bread: 'M4 11c-2-2 0-6 8-6s10 4 8 6v8H4z',
  cup: 'M6 8h12l-1.500 13h-9zM5 8h14M12 8l2-5h3',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  snack: 'M7 3h10l-1 3 2 15H6L8 6zM8 11h8',
  cone: 'M7 11a5 5 0 0 1 10 0zM7 11l5 10 5-10',
  heart: 'M12 20S3 14.5 3 8.8A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 2.8C21 14.5 12 20 12 20z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
  check: 'M5 12l5 5 9-10',
  trash: 'M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13',
  out: 'M10 4H4v16h6M15 8l4 4-4 4M19 12H9',
};

export function Icon({ name, size = 24, className = '' }: { name: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name] || paths.leaf} />
    </svg>
  );
}
