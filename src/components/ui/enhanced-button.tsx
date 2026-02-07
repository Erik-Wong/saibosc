import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Loader2, Sparkles, Rocket, ArrowRight } from 'lucide-react';
import { ReactNode } from 'react';

interface EnhancedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'glow' | 'pulse';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  glowEffect?: boolean;
  pulse?: boolean;
}

export function EnhancedButton({
  className,
  variant = 'primary',
  size = 'md',
  icon,
  iconPosition = 'right',
  loading = false,
  glowEffect = true,
  pulse = false,
  children,
  ...props
}: EnhancedButtonProps) {
  const variants = {
    primary: `
      relative overflow-hidden
      bg-gradient-to-r from-cyan-600 to-blue-700
      hover:from-cyan-500 hover:to-blue-600
      text-white
      font-bold
      border-0
      shadow-[0_0_25px_rgba(6,182,212,0.5)]
      hover:shadow-[0_0_50px_rgba(6,182,212,0.8)]
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-1
      group
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent
      before:translate-x-[-100%] before:skew-x-12
      hover:before:translate-x-[200%]
      hover:before:transition-transform hover:before:duration-700
      active:scale-95
    `,
    secondary: `
      relative overflow-hidden
      border-2 border-slate-600 bg-slate-800/80
      text-white
      hover:bg-slate-700/90
      hover:border-cyan-500/80
      hover:shadow-[0_0_35px_rgba(6,182,212,0.6)]
      hover:text-cyan-50
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-0.5
      group
      active:scale-95
    `,
    ghost: `
      text-slate-300
      hover:bg-slate-800/80
      hover:text-cyan-400
      hover:font-semibold
      hover:scale-105
      transition-all duration-300
      active:scale-95
    `,
    outline: `
      border-2 border-slate-600 bg-transparent
      text-slate-200
      hover:bg-slate-800/80
      hover:border-cyan-500/80
      hover:text-cyan-400
      hover:shadow-[0_0_35px_rgba(6,182,212,0.6)]
      hover:font-semibold
      hover:scale-105
      hover:-translate-y-0.5
      transition-all duration-300
      active:scale-95
    `,
    glow: `
      relative overflow-hidden
      bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-500
      bg-[length:200%_100%]
      animate-gradient-shift
      text-white
      font-bold
      border-0
      shadow-[0_0_40px_rgba(6,182,212,0.6)]
      hover:shadow-[0_0_60px_rgba(6,182,212,0.9)]
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-1
      group
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/25 before:to-transparent
      before:translate-x-[-100%] before:skew-x-12
      hover:before:translate-x-[200%]
      hover:before:transition-transform hover:before:duration-700
      active:scale-95
    `,
    pulse: `
      relative overflow-hidden
      bg-gradient-to-r from-cyan-600 to-blue-700
      text-white
      font-bold
      border-0
      shadow-[0_0_25px_rgba(6,182,212,0.5)]
      hover:shadow-[0_0_50px_rgba(6,182,212,0.8)]
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-1
      group
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent
      before:translate-x-[-100%] before:skew-x-12
      hover:before:translate-x-[200%]
      hover:before:transition-transform hover:before:duration-700
      active:scale-95
      animate-pulse-glow
    `
  };

  const sizes = {
    sm: 'h-9 px-5 text-sm',
    md: 'h-11 px-7 text-base',
    lg: 'h-13 px-9 text-base',
    xl: 'h-15 px-11 text-lg'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6'
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        pulse && 'animate-pulse-glow',
        glowEffect && 'hover:shadow-[0_0_60px_rgba(6,182,212,0.9)]',
        className
      )}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? (
        <Loader2 className={`w-5 h-5 animate-spin ${size === 'xl' ? 'w-6 h-6' : ''}`} />
      ) : (
        <>
          {icon && iconPosition === 'left' && (
            <span className={cn('transition-transform group-hover:scale-110 group-hover:-translate-x-0.5', iconSizes[size])}>
              {icon}
            </span>
          )}
          <span className="relative z-10 flex items-center gap-2">
            {children}
            {variant === 'primary' || variant === 'glow' || variant === 'pulse' ? (
              <Sparkles className={`w-4 h-4 ${size === 'sm' ? 'w-3 h-3' : ''} opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:rotate-12`} />
            ) : null}
          </span>
          {icon && iconPosition === 'right' && (
            <span className={cn('transition-transform group-hover:scale-110 group-hover:translate-x-0.5', iconSizes[size])}>
              {icon}
            </span>
          )}
        </>
      )}
    </button>
  );
}
