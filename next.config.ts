import type { NextConfig } from 'next';
import path from 'path';

const nextConfig: NextConfig = {
  // 设置项目根目录
  ...(process.env.NODE_ENV === 'development' ? {
    turbopack: {
      root: path.resolve(__dirname),
    },
  } : {}),
  // 静态导出配置
  output: 'export',
  // 跳过中间件以避免动态路由问题
  // trailingSlash: true,
  images: {
    unoptimized: true, // 静态导出需要禁用图片优化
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
