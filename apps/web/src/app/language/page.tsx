'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Globe2, ArrowRight } from 'lucide-react';
import { SUPPORTED_LANGUAGES, LanguageCode } from '@ps26003/i18n';
import { useApp } from '@/context/AppContext';
import { Card } from '@/components/design-system/Card';

export default function LanguagePickerPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useApp();

  const handleSelectLanguage = (code: LanguageCode) => {
    setLanguage(code);
    // Proceed to consent screen
    router.push('/consent');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-6 px-2">
      <div className="w-full max-w-2xl mx-auto flex flex-col gap-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-elder-primary text-white flex items-center justify-center text-3xl shadow-sm mb-3">
            <Globe2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text tracking-tight">
            {t.language_select.heading}
          </h1>
          <p className="text-base text-elder-muted font-medium">
            {t.language_select.subheading}
          </p>
        </div>

        {/* Big flags-free buttons with native scripts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;

            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => handleSelectLanguage(lang.code)}
                aria-pressed={isSelected}
                className={`min-h-[100px] p-6 rounded-elder border-2 transition-all flex flex-col justify-center items-center text-center gap-1 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40 shadow-sm active:scale-[0.98] ${
                  isSelected
                    ? 'bg-emerald-50 border-elder-primary ring-2 ring-emerald-700/20'
                    : 'bg-white hover:bg-elder-card border-elder-border hover:border-elder-primary'
                }`}
              >
                {/* Script-native name in large, prominent font */}
                <span className="text-2xl md:text-3xl font-bold text-elder-text">
                  {lang.nativeName}
                </span>
                <span className="text-sm font-semibold text-elder-muted">
                  {lang.name} ({lang.script})
                </span>
              </button>
            );
          })}
        </div>

        {/* Reassuring note */}
        <p className="text-center text-xs text-elder-muted mt-2">
          You can change your language anytime using the language button at the top.
        </p>
      </div>
    </div>
  );
}
