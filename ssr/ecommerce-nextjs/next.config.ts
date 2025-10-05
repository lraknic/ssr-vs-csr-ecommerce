import type { NextConfig } from 'next';
import { UPLOADS_BASE_URL } from '@/utils/constants';

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
  images: {
    remotePatterns: [new URL(process.env.UPLOADS_BASE_URL || UPLOADS_BASE_URL)],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '30mb',
    },
  }
}

process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = "0";

export default nextConfig;
