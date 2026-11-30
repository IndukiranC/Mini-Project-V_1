'use client';

import React from 'react';

export interface IconTileProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  onClick: () => void;
  accentColor?: string;
  badge?: string;
  ariaLabel?: string;
}

export const IconTile: React.FC<IconTileProps> = ({
  title,
  description,
  icon,
  onClick,
  accentColor = '#1B4D3E',
  badge,
  ariaLabel
}) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || `${title}: ${description}`}
      className="group relative w-full min-h-[140px] md:min-h-[180px] p-6 rounded-elder bg-white hover:bg-elder-card border-2 border-elder-border hover:border-elder-primary shadow-sm hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5 active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-emerald-700/40 select-none cursor-pointer"
    >
      {/* Visual left accent bar */}
      <div
        className="hidden sm:block absolute left-0 top-4 bottom-4 w-2 rounded-r-md"
        style={{ backgroundColor: accentColor }}
      />

      {/* Large Icon Container */}
      <div
        className="w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center flex-shrink-0 text-3xl shadow-inner transition-transform group-hover:scale-105"
        style={{ backgroundColor: `${accentColor}18`, color: accentColor }}
      >
        {icon}
      </div>

      {/* Text Info */}
      <div className="flex-1 flex flex-col justify-center">
        <div className="flex items-center justify-center sm:justify-start gap-3">
          <h2 className="text-lg md:text-xl font-bold text-elder-text tracking-tight">
            {title}
          </h2>
          {badge && (
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
              {badge}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm md:text-base text-elder-muted leading-relaxed">
          {description}
        </p>
      </div>
    </button>
  );
};
