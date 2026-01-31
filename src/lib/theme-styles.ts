export interface ThemeStyles {
  bg: string;
  text: string;
  cardBg: string;
  cardBorder: string;
  cardHoverBg: string;
  inputBg: string;
  inputBorder: string;
  inputPlaceholder: string;
  textSecondary: string;
  textTertiary: string;
  mutedText: string;
  cardText: string;
  cardTitle: string;
  cardDescription: string;
  gradientStart: string;
  gradientEnd: string;
}

export const darkTheme: ThemeStyles = {
  bg: 'bg-slate-950',
  text: 'text-white',
  cardBg: 'bg-slate-900',
  cardBorder: 'border-slate-700',
  cardHoverBg: 'hover:bg-slate-900/95',
  inputBg: 'bg-slate-900',
  inputBorder: 'border-slate-700',
  inputPlaceholder: 'placeholder:text-slate-500',
  textSecondary: 'text-slate-200',
  textTertiary: 'text-slate-300',
  mutedText: 'text-slate-400',
  cardText: 'text-slate-200',
  cardTitle: 'text-white',
  cardDescription: 'text-slate-300',
  gradientStart: 'from-cyan-500',
  gradientEnd: 'to-blue-600',
};

export const lightTheme: ThemeStyles = {
  bg: 'bg-slate-50',
  text: 'text-slate-900',
  cardBg: 'bg-white',
  cardBorder: 'border-slate-300',
  cardHoverBg: 'hover:bg-slate-50/95',
  inputBg: 'bg-white',
  inputBorder: 'border-slate-300',
  inputPlaceholder: 'placeholder:text-slate-400',
  textSecondary: 'text-slate-700',
  textTertiary: 'text-slate-800',
  mutedText: 'text-slate-600',
  cardText: 'text-slate-800',
  cardTitle: 'text-slate-900',
  cardDescription: 'text-slate-700',
  gradientStart: 'from-blue-600',
  gradientEnd: 'to-cyan-600',
};

export function getThemeStyles(theme: 'dark' | 'light'): ThemeStyles {
  return theme === 'dark' ? darkTheme : lightTheme;
}
