/**
 * 主题配置 - 由深到浅
 */

export interface ThemeConfig {
  id: string;
  name: string;
  key: string;
  description: string;
  colors: {
    background: string;
    foreground: string;
    card: string;
    cardBorder: string;
    input: string;
    inputBorder: string;
    text: {
      primary: string;
      secondary: string;
      tertiary: string;
    };
    accent: {
      from: string;
      to: string;
    };
  };
}

export const themes: ThemeConfig[] = [
  {
    id: '1',
    name: '深空',
    key: 'deep-space',
    description: '极致深色，营造专业科技感',
    colors: {
      background: 'bg-slate-950',
      foreground: 'text-white',
      card: 'bg-slate-900/90',
      cardBorder: 'border-slate-700',
      input: 'bg-slate-900',
      inputBorder: 'border-slate-700',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-200',
        tertiary: 'text-slate-300',
      },
      accent: {
        from: 'from-cyan-600',
        to: 'to-blue-700',
      },
    },
  },
  {
    id: '2',
    name: '午夜',
    key: 'midnight',
    description: '深邃蓝黑，沉稳商务风格',
    colors: {
      background: 'bg-slate-900',
      foreground: 'text-white',
      card: 'bg-slate-800/90',
      cardBorder: 'border-slate-700',
      input: 'bg-slate-800',
      inputBorder: 'border-slate-700',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-200',
        tertiary: 'text-slate-300',
      },
      accent: {
        from: 'from-blue-600',
        to: 'to-indigo-700',
      },
    },
  },
  {
    id: '3',
    name: '海洋',
    key: 'ocean',
    description: '深邃海洋蓝，清新科技感',
    colors: {
      background: 'bg-slate-800',
      foreground: 'text-white',
      card: 'bg-slate-700/90',
      cardBorder: 'border-slate-600',
      input: 'bg-slate-700',
      inputBorder: 'border-slate-600',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-200',
        tertiary: 'text-slate-300',
      },
      accent: {
        from: 'from-cyan-500',
        to: 'to-teal-600',
      },
    },
  },
  {
    id: '4',
    name: '暮光',
    key: 'twilight',
    description: '温暖暮色，柔和现代风格',
    colors: {
      background: 'bg-slate-700',
      foreground: 'text-white',
      card: 'bg-slate-600/90',
      cardBorder: 'border-slate-500',
      input: 'bg-slate-600',
      inputBorder: 'border-slate-500',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-100',
        tertiary: 'text-slate-200',
      },
      accent: {
        from: 'from-purple-600',
        to: 'to-pink-600',
      },
    },
  },
  {
    id: '5',
    name: '黎明',
    key: 'dawn',
    description: '明亮灰调，简约现代风格',
    colors: {
      background: 'bg-slate-600',
      foreground: 'text-white',
      card: 'bg-slate-500/90',
      cardBorder: 'border-slate-400',
      input: 'bg-slate-500',
      inputBorder: 'border-slate-400',
      text: {
        primary: 'text-white',
        secondary: 'text-slate-50',
        tertiary: 'text-slate-100',
      },
      accent: {
        from: 'from-amber-600',
        to: 'to-orange-600',
      },
    },
  },
  {
    id: '6',
    name: '浅色',
    key: 'light',
    description: '清爽明亮，简约大气风格',
    colors: {
      background: 'bg-slate-100',
      foreground: 'text-slate-900',
      card: 'bg-white/90',
      cardBorder: 'border-slate-300',
      input: 'bg-white',
      inputBorder: 'border-slate-300',
      text: {
        primary: 'text-slate-900',
        secondary: 'text-slate-700',
        tertiary: 'text-slate-600',
      },
      accent: {
        from: 'from-blue-600',
        to: 'to-cyan-600',
      },
    },
  },
];

// 根据key获取主题
export function getThemeByKey(key: string): ThemeConfig | undefined {
  return themes.find(theme => theme.key === key);
}

// 根据id获取主题
export function getThemeById(id: string): ThemeConfig | undefined {
  return themes.find(theme => theme.id === id);
}

// 获取默认主题
export function getDefaultTheme(): ThemeConfig {
  return themes[0]; // 深空主题为默认
}
