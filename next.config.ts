import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin the workspace root: this project may sit inside a larger checkout that
  // has its own lockfile, and Turbopack would otherwise infer that as the root.
  turbopack: { root: import.meta.dirname },
  // Dev-only: `pnpm dev` is reached over 127.0.0.1 as well as localhost (the
  // test runner does), and Next otherwise refuses to serve its client chunks
  // to the "other" host — which silently leaves the page unhydrated.
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
};

export default nextConfig;
