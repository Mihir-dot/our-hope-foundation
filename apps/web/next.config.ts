import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@ohf/shared'],
  experimental: {
    // Keep soft-nav RSC payloads warm longer.
    staleTimes: {
      dynamic: 60,
      static: 300,
    },
    optimizePackageImports: ['framer-motion'],
  },
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: 'localhost', port: '4000', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', port: '4000', pathname: '/**' },
      { protocol: 'http', hostname: 'localhost', pathname: '/**' },
      { protocol: 'http', hostname: '127.0.0.1', pathname: '/**' },
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
    ],
  },
};

export default nextConfig;
