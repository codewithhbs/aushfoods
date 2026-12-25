import type { NextConfig } from 'next';

const api = process.env.API_URL || 'http://localhost:4000';

const config: NextConfig = {
  poweredByHeader: false,
  images: {
    // Wikimedia resizes on its CDN. R2 images are resized once, when uploaded.
    loader: 'custom',
    loaderFile: './lib/image-loader.ts',
    deviceSizes: [500, 960, 1280, 1920],
    imageSizes: [320],
  },
  // In production nginx sends /api to Express directly; this covers development.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${api}/api/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ];
  },
};

export default config;
