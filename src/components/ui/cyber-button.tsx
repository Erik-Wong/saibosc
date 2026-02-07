import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export function CyberButton({
  className,
  variant = 'primary',
  size = 'md',
  children,
  ...props
}: CyberButtonProps) {
  const variants = {
    primary: `
      relative overflow-hidden
      bg-gradient-to-r from-cyan-600 to-blue-700
      hover:from-cyan-500 hover:to-blue-600
      text-white
      font-semibold
      border-0
      shadow-[0_0_20px_rgba(6,182,212,0.3)]
      hover:shadow-[0_0_15px_rgba(6,182,212,0.5),0_0_30px_rgba(6,182,212,0.3),0_0_45px_rgba(6,182,212,0.15)]
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-0.5
      group
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/15 before:to-transparent
      before:translate-x-[-100%] before:skew-x-12
      hover:before:translate-x-[200%]
      hover:before:transition-transform hover:before:duration-700
    `,
    secondary: `
      relative overflow-hidden
      border-slate-600 bg-slate-800
      text-white
      hover:bg-slate-700
      hover:border-cyan-500/70
      hover:shadow-[0_0_15px_rgba(6,182,212,0.4),0_0_30px_rgba(6,182,212,0.2)]
      hover:text-cyan-50
      transition-all duration-300
      hover:scale-105
      hover:-translate-y-0.5
      group
    `,
    ghost: `
      relative overflow-hidden
      text-slate-300
      hover:bg-slate-800/70
      hover:text-cyan-400
      hover:font-medium
      hover:scale-105
      transition-all duration-300
    `,
    outline: `
      relative overflow-hidden
      border-slate-600 bg-transparent
      text-slate-200
      hover:bg-slate-800/70
      hover:border-cyan-500/70
      hover:text-cyan-400
      hover:shadow-[0_0_15px_rgba(6,182,212,0.4),0_0_30px_rgba(6,182,212,0.2)]
      hover:font-medium
      hover:scale-105
      hover:-translate-y-0.5
      transition-all duration-300
    `
  };

  const sizes = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-10 px-6 text-base',
    lg: 'h-12 px-8 text-base'
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </button>
  );
}
