'use client';

import { useTheme } from '@/contexts/ThemeContext';
import { useEffect } from 'react';

interface ThemeWrapperProps {
  children: React.ReactNode;
}

export function ThemeWrapper({ children }: ThemeWrapperProps) {
  const { theme, themeKey } = useTheme();

  useEffect(() => {
    // 设置data-theme属性，用于CSS选择器
    document.documentElement.setAttribute('data-theme', themeKey);
  }, [theme, themeKey]);

  return <div className={theme.colors.background + ' ' + theme.colors.foreground}>{children}</div>;
}
