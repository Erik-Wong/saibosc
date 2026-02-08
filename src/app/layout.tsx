import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/contexts/theme-context';
import { AuthProvider } from '@/contexts/auth-context';

export const metadata: Metadata = {
  title: {
    default: '赛博生成 | AI驱动的全球品牌推广平台',
    template: '%s | 赛博生成',
  },
  description:
    '赛博生成：人工智能重构全球大消费品牌推广新范式。提供标准化SaaS解决方案，从品牌信息输入到自动投放，全流程智能化，1天完成推广初始化。',
  keywords: [
    '赛博生成',
    'AI品牌推广',
    '全球大消费',
    '跨境电商',
    'AI内容创作',
    '智能投放',
    '品牌出海',
    '多语言推广',
    'AI营销',
    '品牌增长',
  ],
  authors: [{ name: '赛博生成团队' }],
  generator: '赛博生成',
  openGraph: {
    title: '赛博生成 | AI驱动的全球品牌推广平台',
    description:
      '人工智能重构全球大消费品牌推广新范式。聚焦全球大消费品牌跨国推广痛点，提供标准化SaaS解决方案。',
    siteName: '赛博生成',
    locale: 'zh_CN',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">
        <AuthProvider>
          <ThemeProvider defaultTheme="dark">
            {children}
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
