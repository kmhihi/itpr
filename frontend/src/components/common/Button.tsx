import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'outline' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-forest text-white hover:bg-forest-dark shadow-sm hover:shadow',
  secondary: 'bg-sage/75 text-charcoal hover:bg-sage border border-forest/20',
  gold: 'bg-champagne text-white hover:bg-champagne-dark shadow-sm',
  outline: 'bg-transparent text-charcoal border border-charcoal/25 hover:border-forest hover:bg-sage/35',
  danger: 'bg-red-700 text-white hover:bg-red-800'
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm tracking-wide',
  md: 'px-5 py-2.5 text-[15px]',
  lg: 'px-8 py-3.5 text-base tracking-wide uppercase'
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
