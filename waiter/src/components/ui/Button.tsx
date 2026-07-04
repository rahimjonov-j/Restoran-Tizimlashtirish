import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { tapHaptic } from '@/lib/haptics';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'default' | 'large';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-brand text-white disabled:bg-brand-200',
  secondary: 'bg-white text-brand-700 border border-brand-200',
  ghost: 'bg-transparent text-gray-700',
  danger: 'bg-red-600 text-white',
};

const sizeClasses: Record<Size, string> = {
  default: 'h-12 px-4 text-base',
  large: 'h-14 px-6 text-lg',
};

export function Button({ variant = 'primary', size = 'default', className = '', onClick, children, ...rest }: ButtonProps) {
  return (
    <button
      className={`min-w-12 rounded-card font-semibold active:scale-95 transition-transform duration-100 disabled:opacity-50 disabled:active:scale-100 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      onClick={(e) => {
        tapHaptic();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
