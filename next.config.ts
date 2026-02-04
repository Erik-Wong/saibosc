import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // 设置项目根目录
  ...(process.env.NODE_ENV === 'development' ? {
    turbopack: {
      root: path.resolve(__dirname),
    },
  } : {}),
  // outputFileTracingRoot: path.resolve(__dirname, '../../'),
  /* config options here */
  allowedDevOrigins: ['*.dev.coze.site', 'saibosc.com', 'www.saibosc.com'],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lf-coze-web-cdn.coze.cn',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'saibosc.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.saibosc.com',
        pathname: '/**',
      },
    ],
  },
  // 确保自定义域名正确路由
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },
};

export default nextConfig;
