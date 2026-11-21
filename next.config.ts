import type { NextConfig } from 'next';
const nextConfig: NextConfig = { poweredByHeader: false, images: { formats: ['image/avif', 'image/webp'] },
  // Docker Desktop on Windows does not forward file-change events, so poll in dev only.
  ...(process.env.NODE_ENV === 'development' ? { watchOptions: { pollIntervalMs: 1000 } } : {}) };
export default nextConfig;
