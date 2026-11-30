'use client';

import React from 'react';

export interface BigButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'warm' | 'outline';
  icon?: React.ReactNode;
  children: React.ReactNode;
  fullWidth?: boolean;
}

export const BigButton: React.FC<BigButtonProps> = ({
  variant = 'primary',
  icon,
  children,
  fullWidth = true,
  className = '',
  disabled,
  ...props
}) => {
  const baseClasses =
    'min-h-touch px-6 py-4 rounded-elder text-base font-semibold transition-all duration-200 flex items-center justify-center gap-4 shadow-sm active:scale-[0.98] focus:outline-none focus:ring-4 select-none cursor-pointer';

  const variantClasses = {
    primary:
      'bg-elder-primary text-white hover:bg-elder-primaryHover focus:ring-emerald-700/50 border-2 border-elder-primary',
    secondary:
      'bg-elder-secondary text-white hover:bg-elder-secondaryHover focus:ring-amber-600/50 border-2 border-elder-secondary',
    warm:
      'bg-elder-card text-elder-text hover:bg-amber-100/80 border-2 border-elder-border focus:ring-elder-primary/30',
    outline:
      'bg-transparent text-elder-text hover:bg-elder-card border-2 border-elder-border focus:ring-elder-primary/40',
  };

  const disabledClasses = disabled
    ? 'opacity-50 cursor-not-allowed active:scale-100'
    : '';

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${disabledClasses} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="flex-shrink-0 text-2xl">{icon}</span>}
      <span className="text-center tracking-wide">{children}</span>
    </button>
  );
};
