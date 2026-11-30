'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export interface DisclaimerProps {
  compact?: boolean;
}

export const Disclaimer: React.FC<DisclaimerProps> = ({ compact = false }) => {
  const { t } = useApp();

  if (compact) {
    return (
      <div
        className="w-full py-2.5 px-4 rounded-xl bg-amber-50/90 border border-amber-300 text-amber-950 text-xs flex items-center justify-center gap-2"
        role="note"
      >
        <AlertCircle className="w-4 h-4 text-amber-700 flex-shrink-0" />
        <span className="font-medium text-center">
          {t.disclaimer.text}
        </span>
      </div>
    );
  }

  return (
    <div
      className="w-full p-4 rounded-elder bg-amber-50 border-2 border-amber-300 text-amber-950 flex flex-col sm:flex-row items-center sm:items-start gap-3 my-4 shadow-sm"
      role="note"
      aria-label="Non-Diagnostic Medical Disclaimer"
    >
      <div className="w-10 h-10 rounded-full bg-amber-200/80 flex items-center justify-center text-amber-800 flex-shrink-0 mt-0.5">
        <AlertCircle className="w-6 h-6" />
      </div>
      <div className="text-center sm:text-left">
        <div className="font-bold text-xs uppercase tracking-wider text-amber-800">
          {t.disclaimer.badge}
        </div>
        <p className="mt-1 text-xs md:text-sm text-amber-950 leading-relaxed font-medium">
          {t.disclaimer.text}
        </p>
      </div>
    </div>
  );
};
