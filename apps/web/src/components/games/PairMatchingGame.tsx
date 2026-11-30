'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Check, Heart, Trees, Music, Flower, Sun } from 'lucide-react';
import { GameShell } from './GameShell';
import { WarmFeedback } from '@/components/design-system/WarmFeedback';
import { useApp } from '@/context/AppContext';
import { TelemetryRecorder } from '@/lib/telemetry';

interface CardItem {
  id: string;
  name: string;
  icon: string;
  bg: string;
}

const CULTURAL_ITEMS: CardItem[] = [
  { id: 'tea', name: 'চাহৰ কুঁহি (Tea Leaf)', icon: 'leaf', bg: '#E8F5E9' },
  { id: 'gamosa', name: 'গামোচা (Gamosa)', icon: 'heart', bg: '#FFEBEE' },
  { id: 'kaziranga', name: 'কাজিৰঙা (Rhino)', icon: 'tree', bg: '#E0F2F1' },
  { id: 'bihu', name: 'বিহু ঢোল (Dhol)', icon: 'music', bg: '#FFF8E1' },
];

export const PairMatchingGame: React.FC = () => {
  const { t, currentUser } = useApp();
  const router = useRouter();

  const [cards, setCards] = useState<Array<{ instanceId: number; item: CardItem }>>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [trialIndex, setTrialIndex] = useState<number>(0);

  const recorderRef = useRef<TelemetryRecorder | null>(null);
  const stimulusTsRef = useRef<number>(0);
  const firstTouchTsRef = useRef<number | undefined>(undefined);
  const dwellStartRef = useRef<number>(0);

  // Initialize deck
  useEffect(() => {
    recorderRef.current = new TelemetryRecorder(
      currentUser?.id || 'elder-borun-gogoi-001',
      'pairs',
      1
    );

    const deck = [...CULTURAL_ITEMS, ...CULTURAL_ITEMS]
      .sort(() => Math.random() - 0.5)
      .map((item, idx) => ({ instanceId: idx, item }));

    setCards(deck);
    stimulusTsRef.current = performance.now();
  }, [currentUser]);

  const handlePointerDown = () => {
    if (!firstTouchTsRef.current) {
      firstTouchTsRef.current = performance.now();
    }
    dwellStartRef.current = performance.now();
  };

  const handleCardClick = async (index: number) => {
    if (flipped.length === 2 || flipped.includes(index)) return;

    const dwellMs = Math.round(performance.now() - dwellStartRef.current);
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      const firstCard = cards[newFlipped[0]];
      const secondCard = cards[newFlipped[1]];
      const isMatch = firstCard.item.id === secondCard.item.id;
      const responseTs = performance.now();

      // Record trial telemetry
      if (recorderRef.current) {
        await recorderRef.current.recordTrial({
          trialIndex,
          stimulusTs: stimulusTsRef.current,
          firstTouchTs: firstTouchTsRef.current,
          responseTs,
          correct: isMatch,
          errorType: isMatch ? undefined : 'mismatch',
          dwellMs,
          difficultyLevel: 1,
        });
      }

      setTrialIndex((prev) => prev + 1);

      if (isMatch) {
        const nextMatched = [...matched, firstCard.item.id];
        setMatched(nextMatched);
        setFlipped([]);
        stimulusTsRef.current = performance.now();
        firstTouchTsRef.current = undefined;

        if (nextMatched.length === CULTURAL_ITEMS.length) {
          setIsCompleted(true);
          if (recorderRef.current) {
            await recorderRef.current.finishRun(true);
          }
        }
      } else {
        // Turn back after gentle pause
        setTimeout(() => {
          setFlipped([]);
          stimulusTsRef.current = performance.now();
          firstTouchTsRef.current = undefined;
        }, 1200);
      }
    }
  };

  const renderIcon = (type: string) => {
    switch (type) {
      case 'leaf':
        return <Trees className="w-10 h-10 text-emerald-800" />;
      case 'heart':
        return <Heart className="w-10 h-10 text-red-700" />;
      case 'tree':
        return <Flower className="w-10 h-10 text-teal-800" />;
      case 'music':
        return <Music className="w-10 h-10 text-amber-800" />;
      default:
        return <Sparkles className="w-10 h-10 text-emerald-700" />;
    }
  };

  if (isCompleted) {
    return (
      <GameShell
        title={t.games.pairs_title}
        subtitle={t.games.pairs_desc}
        instructionVoiceScript={t.games.instruction_pairs}
        level={1}
      >
        <WarmFeedback
          message={t.games.well_done_game}
          submessage="You matched all the cultural memory cards beautifully! Feel free to play again or rest."
          continueText={t.games.back_to_home}
          onContinue={() => router.push('/elder/games')}
        />
      </GameShell>
    );
  }

  return (
    <GameShell
      title={t.games.pairs_title}
      subtitle={t.games.pairs_desc}
      instructionVoiceScript={t.games.instruction_pairs}
      level={1}
      onPauseAndSave={() => {
        if (recorderRef.current) {
          recorderRef.current.finishRun(false);
        }
      }}
    >
      <div className="flex flex-col items-center gap-6">
        {/* Simple progress note */}
        <div className="px-5 py-2.5 rounded-full bg-emerald-50 border-2 border-emerald-300 text-elder-primary text-sm font-bold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-600" />
          <span>
            {t.games.matches_found}: {matched.length} / {CULTURAL_ITEMS.length}
          </span>
        </div>

        {/* 2x4 card grid with >= 64px touch targets */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-2xl px-2">
          {cards.map((card, idx) => {
            const isFlipped = flipped.includes(idx) || matched.includes(card.item.id);

            return (
              <button
                key={card.instanceId}
                type="button"
                onPointerDown={handlePointerDown}
                onClick={() => handleCardClick(idx)}
                disabled={isFlipped}
                className={`min-h-[120px] md:min-h-[140px] rounded-elder border-4 transition-all duration-300 flex flex-col items-center justify-center p-3 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40 shadow-sm active:scale-95 ${
                  isFlipped
                    ? 'bg-white border-elder-primary shadow-md'
                    : 'bg-elder-card hover:bg-amber-100 border-elder-border'
                }`}
                aria-label={isFlipped ? card.item.name : 'Hidden Card'}
              >
                {isFlipped ? (
                  <div className="flex flex-col items-center gap-2 animate-in zoom-in-90">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center"
                      style={{ backgroundColor: card.item.bg }}
                    >
                      {renderIcon(card.item.icon)}
                    </div>
                    <span className="text-xs font-bold text-elder-text text-center line-clamp-1">
                      {card.item.name}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center text-elder-primary mb-1">
                      <Sun className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold text-elder-muted">স্মৃতি</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-elder-muted mt-2">
          {t.games.instruction_pairs}
        </p>
      </div>
    </GameShell>
  );
};
