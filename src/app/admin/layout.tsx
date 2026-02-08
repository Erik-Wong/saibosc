'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ProtectedRoute } from '@/components/protected-route';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  // 管理平台始终使用深色主题，不受主题设置影响
  useEffect(() => {
    // 移除 light 类，确保管理平台始终是深色主题
    const root = document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
    setMounted(true);
  }, []);

  // 登录页面不需要受保护
  const isLoginPage = pathname === '/admin/login';

  if (!mounted) {
    return null;
  }

  return (
    <ProtectedRoute skip={isLoginPage}>
      <div className="min-h-screen bg-slate-950 text-white !important">
        {children}
      </div>
    </ProtectedRoute>
  );
}
