'use client';

import { useEffect } from 'react';
import { ProtectedRoute } from '@/components/protected-route';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 管理平台始终使用深色主题，不受主题设置影响
  useEffect(() => {
    // 移除 light 类，确保管理平台始终是深色主题
    const root = document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
  }, []);

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-950 text-white !important">
        {children}
      </div>
    </ProtectedRoute>
  );
}
