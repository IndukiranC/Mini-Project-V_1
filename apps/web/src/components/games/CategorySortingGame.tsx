'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Layers, Sparkles, Check, ArrowDown, HelpCircle } from 'lucide-react';
import { GameShell } from './GameShell';
import { WarmFeedback } from '@/components/design-system/WarmFeedback';
import { useApp } from '@/context/AppContext';
import { TelemetryRecorder } from '@/lib/telemetry';

interface SortItem {
  id: string;
  name: string;
  color: 'green' | 'amber' | 'blue';
  category: 'tea' | 'festival' | 'wildlife';
  colorLabel: string;
  categoryLabel: string;
}

const ITEMS: SortItem[] = [
  { id: '1', name: 'Fresh Green Leaf', color: 'green', category: 'tea', colorLabel: 'সেউজীয়া (Green)', categoryLabel: 'চাহ (Tea)' },
  { id: '2', name: 'Amber Tea Cup', color: 'amber', category: 'tea', colorLabel: 'সোণালী (Amber)', categoryLabel: 'চাহ (Tea)' },
  { id: '3', name: 'Bihu Dhol', color: 'amber', category: 'festival', colorLabel: 'সোণালী (Amber)', categoryLabel: 'উৎসৱ (Festival)' },
  { id: '4', name: 'Rongali Gamosa', color: 'green', category: 'festival', colorLabel: 'সেউজীয়া (Green)', categoryLabel: 'উৎসৱ (Festival)' },
  { id: '5', name: 'Kaziranga Rhino', color: 'blue', category: 'wildlife', colorLabel: 'নীলা (Blue)', categoryLabel: 'বন্যপ্ৰাণী (Wildlife)' },
  { id: '6', name: 'Majuli Crane', color: 'blue', category: 'wildlife', colorLabel: 'নীলা (Blue)', categoryLabel: 'বন্যপ্ৰাণী (Wildlife)' },
];

export const CategorySortingGame: React.FC = () => {
  const { t, currentUser } = useApp();
  const router = useRouter();

  const [currentRule, setCurrentRule] = useState<'color' | 'category'>('color');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [trialIndex, setTrialIndex] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const recorderRef = useRef<TelemetryRecorder | null>(null);
  const stimulusTsRef = useRef<number>(0);
  const firstTouchTsRef = useRef<number | undefined>(undefined);
  const totalTrials = 12;

  useEffect(() => {
    recorderRef.current = new TelemetryRecorder(
      currentUser?.id || 'elder-borun-gogoi-001',
      'sorting',
      1
    );
    stimulusTsRef.current = performance.now();
  }, [currentUser]);

  const currentItem = ITEMS[currentIndex % ITEMS.length];

  const handleBinSelect = async (selectedProperty: string) => {
    const responseTs = performance.now();
    firstTouchTsRef.current = firstTouchTsRef.current || responseTs;

    let isCorrect = false;
    let isPerseverative = false;

    if (currentRule === 'color') {
      isCorrect = currentItem.color === selectedProperty;
    } else {
      isCorrect = currentItem.category === selectedProperty;
      // Check if perseverative error (answered according to the old 'color' rule)
      if (!isCorrect && currentItem.color === selectedProperty) {
        isPerseverative = true;
      }
    }

    if (recorderRef.current) {
      await recorderRef.current.recordTrial({
        trialIndex,
        stimulusTs: stimulusTsRef.current,
        firstTouchTs: firstTouchTsRef.current,
        responseTs,
        correct: isCorrect,
        errorType: isCorrect ? undefined : isPerseverative ? 'perseverative' : 'mismatch',
        difficultyLevel: currentRule === 'color' ? 1 : 2,
      });
    }

    if (isCorrect) {
      setCorrectCount((prev) => prev + 1);
      setHintMessage('Correct sort! Excellent focus.');
    } else {
      setHintMessage('Gentle hint: check the other characteristic!');
    }

    const nextTrial = trialIndex + 1;
    setTrialIndex(nextTrial);

    // Silent rule switch after 6 trials
    if (nextTrial === 6) {
      setCurrentRule('category');
    }

    if (nextTrial >= totalTrials) {
      setIsCompleted(true);
      if (recorderRef.current) {
        await recorderRef.current.finishRun(true);
      }
    } else {
      setCurrentIndex((prev) => prev + 1);
      stimulusTsRef.current = performance.now();
      firstTouchTsRef.current = undefined;
    }
  };

  if (isCompleted) {
    return (
      <GameShell
        title={t.games.sorting_title}
        subtitle={t.games.sorting_desc}
        instructionVoiceScript={t.games.instruction_sorting}
        level={currentRule === 'color' ? 1 : 2}
      >
        <WarmFeedback
          message={t.games.well_done_game}
          submessage="You showed wonderful mental flexibility adapting across categories and colors!"
          continueText={t.games.back_to_home}
          onContinue={() => router.push('/elder/games')}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      title={t.games.sorting_title}
      subtitle={t.games.sorting_desc}
      instructionVoiceScript={t.games.instruction_sorting}
      level={currentRule === 'color' ? 1 : 2}
      onPauseAndSave={() => {
        if (recorderRef.current) {
          recorderRef.current.finishRun(false);
        }
      }}
    >
      <div className="flex flex-col items-center gap-6 max-w-2xl mx-auto">
        {/* Progress & Hint */}
        <div className="flex items-center gap-4">
          <div className="px-5 py-2 rounded-full bg-emerald-50 border-2 border-emerald-300 text-elder-primary text-sm font-bold flex items-center gap-2">
            <span>Card {trialIndex + 1} of {totalTrials}</span>
          </div>
          {hintMessage && (
            <span className="text-xs font-semibold text-elder-primary animate-in fade-in">
              {hintMessage}
            </span>
          )}
        </div>

        {/* Current Card to Sort */}
        <div className="w-full max-w-sm min-h-[160px] p-6 rounded-elder bg-white border-4 border-elder-primary shadow-md flex flex-col items-center justify-center text-center gap-2">
          <div className="text-xs uppercase font-bold tracking-wider text-elder-muted">
            Card to Sort
          </div>
          <div className="text-2xl font-extrabold text-elder-text">
            {currentItem.name}
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-elder-secondary">
            <span>Color: {currentItem.colorLabel}</span>
            <span>•</span>
            <span>Type: {currentItem.categoryLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-elder-muted font-bold text-sm">
          <ArrowDown className="w-5 h-5 text-elder-primary animate-bounce" />
          <span>Tap the matching box below</span>
        </div>

        {/* 3 Sorting Target Bins */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
          <button
            type="button"
            onClick={() => handleBinSelect(currentRule === 'color' ? 'green' : 'tea')}
            className="min-h-[110px] p-4 rounded-elder bg-emerald-50 hover:bg-emerald-100 border-4 border-emerald-400 flex flex-col items-center justify-center text-center gap-1 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40 active:scale-95 shadow-sm"
          >
            <span className="text-lg font-bold text-emerald-950">
              Box 1
            </span>
            <span className="text-xs font-semibold text-emerald-800">
              Green / Tea Estate
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleBinSelect(currentRule === 'color' ? 'amber' : 'festival')}
            className="min-h-[110px] p-4 rounded-elder bg-amber-50 hover:bg-amber-100 border-4 border-amber-400 flex flex-col items-center justify-center text-center gap-1 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-amber-700/40 active:scale-95 shadow-sm"
          >
            <span className="text-lg font-bold text-amber-950">
              Box 2
            </span>
            <span className="text-xs font-semibold text-amber-800">
              Amber / Bihu Festival
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleBinSelect(currentRule === 'color' ? 'blue' : 'wildlife')}
            className="min-h-[110px] p-4 rounded-elder bg-blue-50 hover:bg-blue-100 border-4 border-blue-400 flex flex-col items-center justify-center text-center gap-1 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-blue-700/40 active:scale-95 shadow-sm"
          >
            <span className="text-lg font-bold text-blue-950">
              Box 3
            </span>
            <span className="text-xs font-semibold text-blue-800">
              Blue / Wildlife Heritage
            </span>
          </button>
        </div>

        <p className="text-center text-xs text-elder-muted">
          {t.games.instruction_sorting}
        </p>
      </div>
    </GameShell>
  );
};
