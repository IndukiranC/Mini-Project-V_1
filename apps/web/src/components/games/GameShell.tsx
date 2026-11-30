'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Volume2, VolumeX, PauseCircle, ArrowLeft, HeartHandshake } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { speakText, stopSpeaking } from '@/lib/speech';
import { BigButton } from '@/components/design-system/BigButton';
import { Card } from '@/components/design-system/Card';

export interface GameShellProps {
  title: string;
  subtitle: string;
  instructionVoiceScript: string;
  level?: number;
  children: React.ReactNode;
  onPauseAndSave?: () => void;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  subtitle,
  instructionVoiceScript,
  level = 1,
  children,
  onPauseAndSave,
}) => {
  const { t, language } = useApp();
  const router = useRouter();
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleToggleVoice = async () => {
    if (isPlayingAudio) {
      stopSpeaking();
      setIsPlayingAudio(false);
    } else {
      setIsPlayingAudio(true);
      await speakText(instructionVoiceScript, language);
      setIsPlayingAudio(false);
    }
  };

  const handleStop = () => {
    stopSpeaking();
    if (onPauseAndSave) {
      onPauseAndSave();
    }
    router.push('/elder/games');
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-6 py-2">
      {/* Game Header Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-elder bg-white border-2 border-elder-border shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/elder/games"
            onClick={handleStop}
            className="w-14 h-14 rounded-2xl bg-elder-card hover:bg-amber-100 flex items-center justify-center text-elder-text border-2 border-elder-border focus:ring-4 focus:ring-emerald-700/30 transition-all flex-shrink-0"
            aria-label={t.nav.back}
          >
            <ArrowLeft className="w-7 h-7" />
          </Link>

          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                {t.games.level} {level}
              </span>
              <span className="text-xs font-bold text-elder-secondary uppercase tracking-wider">
                Neuro-Play
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-elder-text mt-0.5">
              {title}
            </h1>
          </div>
        </div>

        {/* Audio guidance & Pause buttons */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          {/* Read aloud instructions button */}
          <button
            type="button"
            onClick={handleToggleVoice}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-elder-primary font-bold text-sm border border-emerald-300 min-h-[52px] focus:outline-none focus:ring-4 focus:ring-emerald-700/30 cursor-pointer"
            aria-label={isPlayingAudio ? t.nav.stop_audio : t.nav.read_aloud}
          >
            {isPlayingAudio ? (
              <>
                <VolumeX className="w-5 h-5 text-emerald-800 animate-pulse" />
                <span>{t.nav.stop_audio}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-5 h-5 text-emerald-800" />
                <span>{t.nav.read_aloud}</span>
              </>
            )}
          </button>

          {/* Always visible, shaming-free Stop & Save button */}
          <button
            type="button"
            onClick={handleStop}
            className="flex items-center gap-2 px-5 py-2.5 rounded-elder bg-elder-card hover:bg-amber-100 text-elder-text font-bold text-sm border-2 border-elder-border focus:outline-none focus:ring-4 focus:ring-emerald-700/30 transition-all min-h-[52px] cursor-pointer"
            aria-label={t.games.pause_save}
          >
            <PauseCircle className="w-5 h-5 text-amber-700" />
            <span>{t.games.pause_save}</span>
          </button>
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="w-full">{children}</div>
    </div>
  );
};
