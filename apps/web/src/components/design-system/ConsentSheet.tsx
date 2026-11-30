'use client';

import React, { useState } from 'react';
import { ShieldCheck, Volume2, VolumeX, CheckCircle, ArrowRight } from 'lucide-react';
import { BigButton } from './BigButton';
import { Card } from './Card';
import { speakText, stopSpeaking } from '@/lib/speech';
import { useApp } from '@/context/AppContext';

export interface ConsentSheetProps {
  onAccept: () => void;
  onDecline: () => void;
}

export const ConsentSheet: React.FC<ConsentSheetProps> = ({
  onAccept,
  onDecline
}) => {
  const { t, language } = useApp();
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleReadAloud = async () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      await speakText(t.consent.tts_script, language);
      setIsPlayingAudio(false);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      {/* Audio narration button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleReadAloud}
          className="flex items-center gap-3 px-5 py-3 rounded-full bg-emerald-100 text-elder-primary font-semibold border border-emerald-300 hover:bg-emerald-200 focus:ring-4 focus:ring-emerald-700/30 transition-all cursor-pointer min-h-[52px]"
          aria-label={isPlayingAudio ? t.nav.stop_audio : t.nav.read_aloud}
        >
          {isPlayingAudio ? (
            <>
              <VolumeX className="w-6 h-6 animate-pulse" />
              <span>{t.nav.stop_audio}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-6 h-6" />
              <span>{t.nav.read_aloud}</span>
            </>
          )}
        </button>
      </div>

      <Card variant="warm" className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-elder-primary text-white flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-elder-text">
              {t.consent.heading}
            </h1>
            <p className="text-xs text-elder-muted font-medium">
              {t.consent.subheading}
            </p>
          </div>
        </div>

        {/* 4 Plain language points */}
        <div className="space-y-4 pt-2">
          <div className="p-4 rounded-xl bg-white border border-elder-border">
            <h2 className="font-bold text-base text-elder-primary">
              {t.consent.point_1_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.consent.point_1_desc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-elder-border">
            <h2 className="font-bold text-base text-elder-primary">
              {t.consent.point_2_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.consent.point_2_desc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-elder-border">
            <h2 className="font-bold text-base text-elder-primary">
              {t.consent.point_3_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.consent.point_3_desc}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-amber-300 bg-amber-50/50">
            <h2 className="font-bold text-base text-amber-900">
              {t.consent.point_4_title}
            </h2>
            <p className="text-sm text-amber-950 mt-1 leading-relaxed">
              {t.consent.point_4_desc}
            </p>
          </div>
        </div>
      </Card>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 mt-2">
        <BigButton
          variant="primary"
          onClick={() => {
            stopSpeaking();
            onAccept();
          }}
          icon={<CheckCircle className="w-6 h-6" />}
        >
          {t.consent.accept_button}
        </BigButton>
        <BigButton
          variant="outline"
          onClick={() => {
            stopSpeaking();
            onDecline();
          }}
          className="sm:w-1/3"
        >
          {t.consent.decline_button}
        </BigButton>
      </div>
    </div>
  );
};
