'use client';

import React from 'react';

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'surface' | 'warm' | 'highlight';
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  variant = 'surface'
}) => {
  const variantStyles = {
    surface: 'bg-elder-surface border-elder-border',
    warm: 'bg-elder-card border-amber-200/80',
    highlight: 'bg-emerald-50 border-emerald-300',
  };

  return (
    <div
      className={`rounded-elder border-2 p-6 md:p-8 shadow-sm ${variantStyles[variant]} ${className}`}
    >
      {children}
    </div>
  );
};
