'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Trees, CircleDot, Sparkles, CheckCircle2 } from 'lucide-react';
import { GameShell } from './GameShell';
import { WarmFeedback } from '@/components/design-system/WarmFeedback';
import { BigButton } from '@/components/design-system/BigButton';
import { useApp } from '@/context/AppContext';
import { TelemetryRecorder } from '@/lib/telemetry';

export const TargetTapGame: React.FC = () => {
  const { t, currentUser } = useApp();
  const router = useRouter();

  const [currentStimulus, setCurrentStimulus] = useState<'target' | 'distractor' | null>(null);
  const [trialCount, setTrialCount] = useState<number>(0);
  const [scoreHits, setScoreHits] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);

  const recorderRef = useRef<TelemetryRecorder | null>(null);
  const stimulusTsRef = useRef<number>(0);
  const firstTouchTsRef = useRef<number | undefined>(undefined);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const totalTrials = 12;

  useEffect(() => {
    recorderRef.current = new TelemetryRecorder(
      currentUser?.id || 'elder-borun-gogoi-001',
      'gonogo',
      1
    );

    startNextTrial();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentUser]);

  const startNextTrial = () => {
    setCurrentStimulus(null);
    setFeedbackText(null);
    firstTouchTsRef.current = undefined;

    // Random inter-stimulus interval (1000ms - 2000ms)
    const delay = 1000 + Math.random() * 1000;

    timerRef.current = setTimeout(() => {
      const isTarget = Math.random() < 0.65; // 65% target
      const stimulusType = isTarget ? 'target' : 'distractor';
      setCurrentStimulus(stimulusType);
      stimulusTsRef.current = performance.now();

      // Auto dismiss stimulus after 2.5 seconds if untouched
      timerRef.current = setTimeout(() => {
        handleTimeout(stimulusType);
      }, 2500);
    }, delay);
  };

  const handleTimeout = async (stimulusType: 'target' | 'distractor') => {
    const responseTs = performance.now();

    if (stimulusType === 'target') {
      // Omission error (missed target)
      if (recorderRef.current) {
        await recorderRef.current.recordTrial({
          trialIndex: trialCount,
          stimulusTs: stimulusTsRef.current,
          responseTs,
          correct: false,
          errorType: 'omission',
          difficultyLevel: 1,
        });
      }
    } else {
      // Correct withholding on distractor
      if (recorderRef.current) {
        await recorderRef.current.recordTrial({
          trialIndex: trialCount,
          stimulusTs: stimulusTsRef.current,
          responseTs,
          correct: true,
          difficultyLevel: 1,
        });
      }
    }

    advanceOrFinish();
  };

  const handleUserTap = async () => {
    if (!currentStimulus) return;
    if (timerRef.current) clearTimeout(timerRef.current);

    const responseTs = performance.now();
    firstTouchTsRef.current = responseTs;

    const isCorrect = currentStimulus === 'target';

    if (recorderRef.current) {
      await recorderRef.current.recordTrial({
        trialIndex: trialCount,
        stimulusTs: stimulusTsRef.current,
        firstTouchTs: firstTouchTsRef.current,
        responseTs,
        correct: isCorrect,
        errorType: isCorrect ? undefined : 'commission',
        difficultyLevel: 1,
      });
    }

    if (isCorrect) {
      setScoreHits((prev) => prev + 1);
      setFeedbackText('Great reaction! +1');
    } else {
      setFeedbackText('Gentle pause: remember, only tap the green leaf!');
    }

    advanceOrFinish();
  };

  const advanceOrFinish = () => {
    const nextTrial = trialCount + 1;
    setTrialCount(nextTrial);

    if (nextTrial >= totalTrials) {
      setIsCompleted(true);
      if (recorderRef.current) {
        recorderRef.current.finishRun(true);
      }
    } else {
      startNextTrial();
    }
  };

  if (isCompleted) {
    return (
      <GameShell
        title={t.games.gonogo_title}
        subtitle={t.games.gonogo_desc}
        instructionVoiceScript={t.games.instruction_gonogo}
        level={1}
      >
        <WarmFeedback
          message={t.games.well_done_game}
          submessage="Wonderful attention and alertness! Taking time for brain activities keeps your focus strong."
          continueText={t.games.back_to_home}
          onContinue={() => router.push('/elder/games')}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      title={t.games.gonogo_title}
      subtitle={t.games.gonogo_desc}
      instructionVoiceScript={t.games.instruction_gonogo}
      level={1}
      onPauseAndSave={() => {
        if (recorderRef.current) {
          recorderRef.current.finishRun(false);
        }
      }}
    >
      <div className="flex flex-col items-center gap-6 max-w-xl mx-auto">
        {/* Progress */}
        <div className="px-5 py-2 rounded-full bg-emerald-50 border-2 border-emerald-300 text-elder-primary text-sm font-bold flex items-center gap-2">
          <span>
            Activity {trialCount + 1} of {totalTrials}
          </span>
        </div>

        {/* Big Stimulus Display Arena */}
        <div className="w-full min-h-[220px] rounded-elder border-4 border-elder-border bg-white flex flex-col items-center justify-center p-6 shadow-sm">
          {currentStimulus === 'target' ? (
            <div className="flex flex-col items-center gap-3 animate-in zoom-in-95">
              <div className="w-24 h-24 rounded-full bg-emerald-100 border-4 border-emerald-400 flex items-center justify-center text-emerald-800 shadow-inner">
                <Trees className="w-14 h-14" />
              </div>
              <span className="text-xl font-bold text-emerald-900">
                চাহৰ পাত (Fresh Tea Leaf)
              </span>
            </div>
          ) : currentStimulus === 'distractor' ? (
            <div className="flex flex-col items-center gap-3 animate-in zoom-in-95">
              <div className="w-24 h-24 rounded-full bg-gray-200 border-4 border-gray-400 flex items-center justify-center text-gray-700 shadow-inner">
                <CircleDot className="w-14 h-14" />
              </div>
              <span className="text-xl font-bold text-gray-800">
                নদীৰ শিল (River Stone)
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-elder-muted animate-pulse">
              <Sparkles className="w-10 h-10 text-amber-500" />
              <span className="text-base font-semibold">{t.games.wait}</span>
            </div>
          )}
        </div>

        {/* Feedback snippet */}
        {feedbackText && (
          <div className="text-sm font-bold text-elder-primary text-center">
            {feedbackText}
          </div>
        )}

        {/* Large Min-Touch Button */}
        <div className="w-full">
          <BigButton
            variant={currentStimulus === 'target' ? 'primary' : 'secondary'}
            onClick={handleUserTap}
            disabled={!currentStimulus}
            className="min-h-[84px] text-xl font-extrabold"
          >
            {currentStimulus === 'target' ? t.games.tap_now : t.games.wait}
          </BigButton>
        </div>

        <p className="text-center text-xs text-elder-muted">
          {t.games.instruction_gonogo}
        </p>
      </div>
    </GameShell>
  );
};
