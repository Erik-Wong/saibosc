/**
 * 主题配置 - 6种独特风格的主题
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
    name: '科技蓝',
    key: 'tech-blue',
    description: '赛博科技风格，青蓝渐变，未来感十足',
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
        from: 'from-cyan-500',
        to: 'to-blue-600',
      },
    },
  },
  {
    id: '2',
    name: '赛博紫',
    key: 'cyber-purple',
    description: '赛博朋克风格，紫粉渐变，炫酷前卫',
    colors: {
      background: 'bg-indigo-950',
      foreground: 'text-white',
      card: 'bg-indigo-900/90',
      cardBorder: 'border-purple-700',
      input: 'bg-indigo-900',
      inputBorder: 'border-purple-700',
      text: {
        primary: 'text-white',
        secondary: 'text-purple-200',
        tertiary: 'text-purple-300',
      },
      accent: {
        from: 'from-purple-500',
        to: 'to-pink-600',
      },
    },
  },
  {
    id: '3',
    name: '森林绿',
    key: 'forest-green',
    description: '自然生态风格，翠绿渐变，清新自然',
    colors: {
      background: 'bg-emerald-950',
      foreground: 'text-white',
      card: 'bg-emerald-900/90',
      cardBorder: 'border-green-700',
      input: 'bg-emerald-900',
      inputBorder: 'border-green-700',
      text: {
        primary: 'text-white',
        secondary: 'text-emerald-200',
        tertiary: 'text-emerald-300',
      },
      accent: {
        from: 'from-emerald-500',
        to: 'to-teal-600',
      },
    },
  },
  {
    id: '4',
    name: '火焰红',
    key: 'fire-red',
    description: '热情活力风格，橙红渐变，充满能量',
    colors: {
      background: 'bg-orange-950',
      foreground: 'text-white',
      card: 'bg-orange-900/90',
      cardBorder: 'border-red-700',
      input: 'bg-orange-900',
      inputBorder: 'border-red-700',
      text: {
        primary: 'text-white',
        secondary: 'text-orange-200',
        tertiary: 'text-orange-300',
      },
      accent: {
        from: 'from-orange-500',
        to: 'to-red-600',
      },
    },
  },
  {
    id: '5',
    name: '极光绿',
    key: 'aurora-cyan',
    description: '极光冰蓝风格，青绿渐变，梦幻唯美',
    colors: {
      background: 'bg-cyan-950',
      foreground: 'text-white',
      card: 'bg-cyan-900/90',
      cardBorder: 'border-teal-700',
      input: 'bg-cyan-900',
      inputBorder: 'border-teal-700',
      text: {
        primary: 'text-white',
        secondary: 'text-cyan-200',
        tertiary: 'text-cyan-300',
      },
      accent: {
        from: 'from-teal-400',
        to: 'to-emerald-500',
      },
    },
  },
  {
    id: '6',
    name: '星空金',
    key: 'starry-gold',
    description: '奢华星空风格，金橙渐变，尊贵大气',
    colors: {
      background: 'bg-amber-950',
      foreground: 'text-white',
      card: 'bg-amber-900/90',
      cardBorder: 'border-yellow-700',
      input: 'bg-amber-900',
      inputBorder: 'border-yellow-700',
      text: {
        primary: 'text-white',
        secondary: 'text-amber-200',
        tertiary: 'text-amber-300',
      },
      accent: {
        from: 'from-amber-400',
        to: 'to-yellow-500',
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
  return themes[0]; // 科技蓝主题为默认
}
