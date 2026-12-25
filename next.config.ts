import type { NextConfig } from 'next';

// EXPORT=1 (set by scripts/build-static.mjs) builds plain static files into out/ for Cloudflare.
// Everything else (npm run dev, Docker, `next build`) behaves as before.
const exporting = process.env.EXPORT === '1';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(exporting
    ? { output: 'export', images: { unoptimized: true } }
    : { images: { formats: ['image/avif', 'image/webp'] } }),
  // Docker Desktop on Windows does not forward file-change events, so poll in dev only.
  ...(process.env.NODE_ENV === 'development' ? { watchOptions: { pollIntervalMs: 1000 } } : {}),
};
export default nextConfig;
