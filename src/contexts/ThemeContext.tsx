'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { themes, getThemeByKey, ThemeConfig } from '@/lib/themes';

interface ThemeContextType {
  theme: ThemeConfig;
  themeKey: string;
  isLoading: boolean;
  // 便捷的颜色类名获取
  getBackgroundColor: () => string;
  getForegroundColor: () => string;
  getCardBackground: () => string;
  getCardBorder: () => string;
  getInputBackground: () => string;
  getInputBorder: () => string;
  getTextPrimary: () => string;
  getTextSecondary: () => string;
  getTextTertiary: () => string;
  getAccentGradient: () => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function ThemeContent({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKey] = useState('tech-blue');
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeConfig>(themes[0]);

  // 所有Hooks必须在组件顶部调用
  useEffect(() => {
    loadCurrentTheme();
  }, []);

  useEffect(() => {
    // 设置data-theme属性，用于CSS选择器和CSS变量
    document.documentElement.setAttribute('data-theme', themeKey);
  }, [themeKey]);

  const loadCurrentTheme = async () => {
    try {
      const response = await fetch('/api/theme/current');
      const result = await response.json();
      if (result.success && result.data) {
        const key = result.data.themeKey || 'tech-blue';
        setThemeKey(key);
        const themeConfig = getThemeByKey(key) || themes[0];
        setTheme(themeConfig);
      }
    } catch (error) {
      console.error('加载主题失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 便捷的颜色类名获取函数
  const getBackgroundColor = () => theme.colors.background;
  const getForegroundColor = () => theme.colors.foreground;
  const getCardBackground = () => theme.colors.card;
  const getCardBorder = () => theme.colors.cardBorder;
  const getInputBackground = () => theme.colors.input;
  const getInputBorder = () => theme.colors.inputBorder;
  const getTextPrimary = () => theme.colors.text.primary;
  const getTextSecondary = () => theme.colors.text.secondary;
  const getTextTertiary = () => theme.colors.text.tertiary;
  const getAccentGradient = () => `bg-gradient-to-r ${theme.colors.accent.from} ${theme.colors.accent.to}`;

  // 条件渲染现在在所有Hooks调用之后
  if (isLoading) {
    return <div className="min-h-screen bg-slate-950"></div>;
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeKey,
        isLoading,
        getBackgroundColor,
        getForegroundColor,
        getCardBackground,
        getCardBorder,
        getInputBackground,
        getInputBorder,
        getTextPrimary,
        getTextSecondary,
        getTextTertiary,
        getAccentGradient,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  return <ThemeContent>{children}</ThemeContent>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
