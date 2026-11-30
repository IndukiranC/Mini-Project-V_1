'use client';

import React from 'react';

export interface ProgressDotsProps {
  totalSteps: number;
  currentStep: number; // 1-based
  labels?: string[];
}

export const ProgressDots: React.FC<ProgressDotsProps> = ({
  totalSteps,
  currentStep,
  labels = []
}) => {
  return (
    <div className="flex flex-col items-center gap-2 py-2" role="progressbar" aria-valuenow={currentStep} aria-valuemin={1} aria-valuemax={totalSteps}>
      <div className="flex items-center gap-3">
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const stepNum = idx + 1;
          const isDone = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;

          return (
            <div
              key={idx}
              className={`rounded-full transition-all duration-300 ${
                isCurrent
                  ? 'w-8 h-4 bg-elder-primary rounded-lg ring-2 ring-emerald-600/40'
                  : isDone
                  ? 'w-4 h-4 bg-emerald-600'
                  : 'w-4 h-4 bg-gray-300'
              }`}
              aria-label={`Step ${stepNum} of ${totalSteps}`}
            />
          );
        })}
      </div>
      {labels[currentStep - 1] && (
        <span className="text-sm font-medium text-elder-muted">
          {labels[currentStep - 1]}
        </span>
      )}
    </div>
  );
};
