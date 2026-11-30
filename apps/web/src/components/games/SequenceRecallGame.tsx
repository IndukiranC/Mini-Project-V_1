'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Play, Award, Volume2 } from 'lucide-react';
import { GameShell } from './GameShell';
import { WarmFeedback } from '@/components/design-system/WarmFeedback';
import { BigButton } from '@/components/design-system/BigButton';
import { useApp } from '@/context/AppContext';
import { TelemetryRecorder } from '@/lib/telemetry';

interface Pad {
  id: number;
  name: string;
  subname: string;
  color: string;
  activeColor: string;
  freq: number;
}

const PADS: Pad[] = [
  { id: 0, name: 'Assam Tea', subname: 'চাহ বাগিচা', color: '#1B4D3E', activeColor: '#34D399', freq: 261.63 },
  { id: 1, name: 'Terracotta', subname: 'মাটিৰ চাকি', color: '#C86D2C', activeColor: '#FBBF24', freq: 329.63 },
  { id: 2, name: 'Brahmaputra', subname: 'লুইতৰ নীলা', color: '#1E40AF', activeColor: '#60A5FA', freq: 392.00 },
  { id: 3, name: 'Mustard Gold', subname: 'সৰিয়হ ডৰা', color: '#B45309', activeColor: '#FDE047', freq: 523.25 },
];

export const SequenceRecallGame: React.FC = () => {
  const { t, currentUser } = useApp();
  const router = useRouter();

  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState<number>(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isShowingSequence, setIsShowingSequence] = useState<boolean>(false);
  const [currentSpan, setCurrentSpan] = useState<number>(2);
  const [maxSpanReached, setMaxSpanReached] = useState<number>(2);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [gameStarted, setGameStarted] = useState<boolean>(false);

  const recorderRef = useRef<TelemetryRecorder | null>(null);
  const stimulusTsRef = useRef<number>(0);
  const firstTouchTsRef = useRef<number | undefined>(undefined);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    recorderRef.current = new TelemetryRecorder(
      currentUser?.id || 'elder-borun-gogoi-001',
      'sequence',
      1
    );

    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [currentUser]);

  const playTone = (freq: number) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      const osc = audioCtxRef.current.createOscillator();
      const gain = audioCtxRef.current.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, audioCtxRef.current.currentTime);
      gain.gain.setValueAtTime(0.2, audioCtxRef.current.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtxRef.current.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(audioCtxRef.current.destination);
      osc.start();
      osc.stop(audioCtxRef.current.currentTime + 0.5);
    } catch (e) {
      // Audio fallback without crashing
    }
  };

  const startRound = (spanLength: number) => {
    const newSeq: number[] = [];
    for (let i = 0; i < spanLength; i++) {
      newSeq.push(Math.floor(Math.random() * 4));
    }
    setSequence(newSeq);
    setUserStep(0);
    setIsShowingSequence(true);

    // Playback sequence
    newSeq.forEach((padId, idx) => {
      setTimeout(() => {
        setActivePad(padId);
        playTone(PADS[padId].freq);
        setTimeout(() => {
          setActivePad(null);
          if (idx === newSeq.length - 1) {
            setIsShowingSequence(false);
            stimulusTsRef.current = performance.now();
            firstTouchTsRef.current = undefined;
          }
        }, 500);
      }, (idx + 1) * 800);
    });
  };

  const handleStartGame = () => {
    setGameStarted(true);
    startRound(2);
  };

  const handlePadClick = async (padId: number) => {
    if (isShowingSequence || !gameStarted || isCompleted) return;

    if (!firstTouchTsRef.current) {
      firstTouchTsRef.current = performance.now();
    }

    setActivePad(padId);
    playTone(PADS[padId].freq);
    setTimeout(() => setActivePad(null), 250);

    const expectedPadId = sequence[userStep];
    const isCorrect = padId === expectedPadId;
    const responseTs = performance.now();

    if (!isCorrect) {
      // Incorrect tap
      if (recorderRef.current) {
        await recorderRef.current.recordTrial({
          trialIndex,
          stimulusTs: stimulusTsRef.current,
          firstTouchTs: firstTouchTsRef.current,
          responseTs,
          correct: false,
          errorType: 'sequence_mismatch',
          difficultyLevel: currentSpan,
        });
      }
      setTrialIndex((prev) => prev + 1);

      // Finish gently after trial or retry
      if (trialIndex >= 5) {
        setIsCompleted(true);
        if (recorderRef.current) {
          await recorderRef.current.finishRun(true);
        }
      } else {
        // Replay same or slightly easier
        setTimeout(() => startRound(Math.max(2, currentSpan)), 1000);
      }
      return;
    }

    // Correct tap
    const nextStep = userStep + 1;
    setUserStep(nextStep);

    if (nextStep === sequence.length) {
      // Completed current sequence!
      const newMaxSpan = Math.max(maxSpanReached, sequence.length);
      setMaxSpanReached(newMaxSpan);

      if (recorderRef.current) {
        await recorderRef.current.recordTrial({
          trialIndex,
          stimulusTs: stimulusTsRef.current,
          firstTouchTs: firstTouchTsRef.current,
          responseTs,
          correct: true,
          difficultyLevel: currentSpan,
        });
      }

      setTrialIndex((prev) => prev + 1);

      if (sequence.length >= 5 || trialIndex >= 6) {
        setIsCompleted(true);
        if (recorderRef.current) {
          await recorderRef.current.finishRun(true);
        }
      } else {
        const nextSpan = currentSpan + 1;
        setCurrentSpan(nextSpan);
        setTimeout(() => startRound(nextSpan), 1200);
      }
    }
  };

  if (isCompleted) {
    return (
      <GameShell
        title={t.games.sequence_title}
        subtitle={t.games.sequence_desc}
        instructionVoiceScript={t.games.instruction_sequence}
        level={maxSpanReached}
      >
        <WarmFeedback
          message={t.games.well_done_game}
          submessage={`You reached a working memory sequence span of ${maxSpanReached}! Gentle pattern practice keeps your memory fresh.`}
          continueText={t.games.back_to_home}
          onContinue={() => router.push('/elder/games')}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      title={t.games.sequence_title}
      subtitle={t.games.sequence_desc}
      instructionVoiceScript={t.games.instruction_sequence}
      level={currentSpan}
      onPauseAndSave={() => {
        if (recorderRef.current) {
          recorderRef.current.finishRun(false);
        }
      }}
    >
      <div className="flex flex-col items-center gap-6 max-w-xl mx-auto">
        {/* Status indicator */}
        <div className="flex items-center gap-4">
          <div className="px-5 py-2.5 rounded-full bg-emerald-50 border-2 border-emerald-300 text-elder-primary text-sm font-bold flex items-center gap-2 shadow-sm">
            <Award className="w-5 h-5 text-amber-600" />
            <span>{t.games.span_reached}: {currentSpan} steps</span>
          </div>
          <div className="px-4 py-2 rounded-full bg-white border border-elder-border text-xs font-semibold text-elder-muted">
            {isShowingSequence ? t.games.watch_sequence : t.games.your_turn}
          </div>
        </div>

        {/* 2x2 Tactile Colored Pads (min 130px each) */}
        <div className="grid grid-cols-2 gap-5 w-full max-w-md p-4 bg-white rounded-elder border-4 border-elder-border shadow-sm">
          {PADS.map((pad) => {
            const isLit = activePad === pad.id;
            return (
              <button
                key={pad.id}
                type="button"
                onClick={() => handlePadClick(pad.id)}
                disabled={isShowingSequence || !gameStarted}
                className={`min-h-[130px] rounded-2xl transition-all duration-150 flex flex-col items-center justify-center p-4 border-4 shadow-sm select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40 active:scale-95 ${
                  isLit
                    ? 'scale-105 shadow-lg border-white brightness-125'
                    : 'border-transparent'
                }`}
                style={{
                  backgroundColor: isLit ? pad.activeColor : pad.color,
                  color: isLit ? '#111827' : '#FFFFFF',
                }}
                aria-label={`${pad.name} ${pad.subname}`}
              >
                <span className="text-lg font-extrabold tracking-wide">
                  {pad.name}
                </span>
                <span className="text-xs font-semibold opacity-90 mt-1">
                  {pad.subname}
                </span>
              </button>
            );
          })}
        </div>

        {!gameStarted && (
          <div className="w-full">
            <BigButton
              variant="primary"
              onClick={handleStartGame}
              icon={<Play className="w-6 h-6" />}
              className="min-h-[72px] text-xl font-extrabold"
            >
              {t.games.start_game}
            </BigButton>
          </div>
        )}

        <p className="text-center text-xs text-elder-muted">
          {t.games.instruction_sequence}
        </p>
      </div>
    </GameShell>
  );
};
