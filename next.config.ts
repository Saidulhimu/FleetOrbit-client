import type { NextConfig } from 'next';

const apiOrigin = process.env.API_PROXY_ORIGIN;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  compress: true,
  experimental: {
    optimizePackageImports: ['lucide-react', 'recharts'],
  },
  async rewrites() {
    if (!apiOrigin) {
      return [];
    }

    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiOrigin.replace(/\/$/, '')}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
