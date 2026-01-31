'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { themes, getThemeByKey, ThemeConfig } from '@/lib/themes';

interface ThemeContextType {
  theme: ThemeConfig;
  themeKey: string;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeKey, setThemeKey] = useState('deep-space');
  const [isLoading, setIsLoading] = useState(true);
  const [theme, setTheme] = useState<ThemeConfig>(themes[0]);

  useEffect(() => {
    loadCurrentTheme();
  }, []);

  const loadCurrentTheme = async () => {
    try {
      const response = await fetch('/api/theme/current');
      const result = await response.json();
      if (result.success && result.data) {
        const key = result.data.themeKey || 'deep-space';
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

  if (isLoading) {
    return <div className="min-h-screen bg-slate-950"></div>;
  }

  return (
    <ThemeContext.Provider value={{ theme, themeKey, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
