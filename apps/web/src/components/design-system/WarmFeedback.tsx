'use client';

import React from 'react';
import { Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { BigButton } from './BigButton';

export interface WarmFeedbackProps {
  message?: string;
  submessage?: string;
  onContinue: () => void;
  continueText?: string;
}

export const WarmFeedback: React.FC<WarmFeedbackProps> = ({
  message = 'Wonderful effort!',
  submessage = 'Taking time for yourself and practicing is a gift to your well-being.',
  onContinue,
  continueText = 'Continue'
}) => {
  return (
    <div className="p-8 text-center rounded-elder bg-elder-surface border-2 border-emerald-200 shadow-md flex flex-col items-center max-w-xl mx-auto my-6">
      <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center text-elder-primary mb-4">
        <Sparkles className="w-10 h-10" />
      </div>
      <h3 className="text-2xl font-bold text-elder-primary mb-2">
        {message}
      </h3>
      <p className="text-base text-elder-muted leading-relaxed mb-6">
        {submessage}
      </p>
      <BigButton variant="primary" onClick={onContinue}>
        {continueText}
      </BigButton>
    </div>
  );
};
