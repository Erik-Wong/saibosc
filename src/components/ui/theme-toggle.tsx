'use client';

import { useTheme } from '@/contexts/theme-context';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      className="relative overflow-hidden transition-all duration-300 hover:scale-110"
      style={{
        background: theme === 'dark'
          ? 'linear-gradient(135deg, #1e293b 0%, #334155 100%)'
          : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        borderColor: theme === 'dark' ? '#475569' : '#cbd5e1',
      }}
    >
      <div className="relative z-10">
        {theme === 'dark' ? (
          <Moon className="h-5 w-5 text-blue-200" />
        ) : (
          <Sun className="h-5 w-5 text-orange-500" />
        )}
      </div>
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          theme === 'dark' ? 'opacity-0' : 'opacity-100'
        }`}
        style={{
          background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
    </Button>
  );
}
