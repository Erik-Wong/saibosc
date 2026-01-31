'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

export function AdminThemeToggle() {
  const [homepageTheme, setHomepageTheme] = useState<'dark' | 'light'>('dark');
  const [mounted, setMounted] = useState(false);

  // 从数据库加载主页主题设置
  useEffect(() => {
    setMounted(true);
    const fetchTheme = async () => {
      try {
        const response = await fetch('/api/theme-settings');
        if (response.ok) {
          const data = await response.json();
          setHomepageTheme(data.theme || 'dark');
        }
      } catch (error) {
        console.error('加载主题设置失败:', error);
      }
    };
    fetchTheme();
  }, []);

  // 切换主页主题
  const toggleHomepageTheme = async () => {
    const newTheme = homepageTheme === 'dark' ? 'light' : 'dark';
    try {
      const response = await fetch('/api/theme-settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ theme: newTheme }),
      });

      if (response.ok) {
        setHomepageTheme(newTheme);
        // 同时更新 localStorage，使主页能够立即使用新主题
        localStorage.setItem('theme', newTheme);
        // 通知用户主题已切换（仅影响主页）
        const message = newTheme === 'dark' ? '主页已切换为深色主题' : '主页已切换为亮色主题';
        console.log(message);
      }
    } catch (error) {
      console.error('设置主题失败:', error);
    }
  };

  if (!mounted) {
    return (
      <Button
        variant="outline"
        size="icon"
        className="size-9 relative overflow-hidden transition-all duration-300 hover:scale-110"
        style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', borderColor: '#475569' }}
      >
        <div className="relative z-10">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon h-5 w-5 text-blue-200">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
          </svg>
        </div>
        <div className="absolute inset-0 transition-opacity duration-300 opacity-0" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)' }}></div>
      </Button>
    );
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleHomepageTheme}
      className="size-9 relative overflow-hidden transition-all duration-300 hover:scale-110"
      style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 100%)', borderColor: '#475569' }}
      title={homepageTheme === 'dark' ? '主页主题: 深色' : '主页主题: 亮色'}
    >
      <div className="relative z-10">
        {homepageTheme === 'dark' ? (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon h-5 w-5 text-blue-200">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun h-5 w-5 text-yellow-300">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2"></path>
            <path d="M12 20v2"></path>
            <path d="m4.93 4.93 1.41 1.41"></path>
            <path d="m17.66 17.66 1.41 1.41"></path>
            <path d="M2 12h2"></path>
            <path d="M20 12h2"></path>
            <path d="m6.34 17.66-1.41 1.41"></path>
            <path d="m19.07 4.93-1.41 1.41"></path>
          </svg>
        )}
      </div>
      <div className="absolute inset-0 transition-opacity duration-300 opacity-0" style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)' }}></div>
    </Button>
  );
}
