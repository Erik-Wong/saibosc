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
      bg-gradient-to-r from-cyan-500 to-blue-600
      hover:from-cyan-400 hover:to-blue-500
      text-white
      border-0
      shadow-[0_0_20px_rgba(6,182,212,0.3)]
      hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]
      transition-all duration-300
      group
      before:absolute before:inset-0
      before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent
      before:translate-x-[-100%] before:skew-x-12
      hover:before:translate-x-[200%]
      hover:before:transition-transform hover:before:duration-700
    `,
    secondary: `
      relative overflow-hidden
      border-slate-700 bg-slate-900/50
      hover:bg-slate-800
      hover:border-cyan-500/50
      hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]
      transition-all duration-300
      group
    `,
    ghost: `
      hover:bg-slate-800/50
      hover:text-cyan-400
      transition-all duration-300
    `,
    outline: `
      border-slate-700 bg-transparent
      hover:bg-slate-800
      hover:border-cyan-500/50
      hover:text-cyan-400
      hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]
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
