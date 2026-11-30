'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Brain, LayoutGrid, Target, Sparkles, Layers } from 'lucide-react';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';

export default function GamesHubPage() {
  const { t } = useApp();
  const router = useRouter();

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto w-full py-2">
      {/* Header */}
      <div className="flex items-center justify-between p-6 rounded-elder bg-white border-2 border-elder-border shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/elder"
            className="w-14 h-14 rounded-2xl bg-elder-card hover:bg-amber-100 flex items-center justify-center text-elder-text border-2 border-elder-border focus:ring-4 focus:ring-emerald-700/30 transition-all flex-shrink-0"
            aria-label={t.nav.back}
          >
            <ArrowLeft className="w-7 h-7" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-elder-secondary font-bold text-xs uppercase tracking-wider">
              <Brain className="w-4 h-4" />
              <span>Neuro-Play Cognitive Platform</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-0.5">
              {t.games.title}
            </h1>
            <p className="text-sm text-elder-muted font-medium mt-1">
              {t.games.subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* 4 Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Game 1: Pair Matching */}
        <Link
          href="/elder/games/pairs"
          className="group p-6 rounded-elder bg-white hover:bg-elder-card border-2 border-elder-border hover:border-elder-primary shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-elder-primary flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                <LayoutGrid className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-900 border border-emerald-300">
                Episodic Memory
              </span>
            </div>
            <h2 className="text-xl font-bold text-elder-text">
              {t.games.pairs_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.games.pairs_desc}
            </p>
          </div>

          <div className="w-full py-3 px-4 rounded-xl bg-elder-primary group-hover:bg-elder-primaryHover text-white font-bold text-center text-sm shadow-sm">
            {t.games.start_game}
          </div>
        </Link>

        {/* Game 2: Target Tap (Go/No-Go) */}
        <Link
          href="/elder/games/gonogo"
          className="group p-6 rounded-elder bg-white hover:bg-elder-card border-2 border-elder-border hover:border-elder-primary shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                <Target className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300">
                Attention & Speed
              </span>
            </div>
            <h2 className="text-xl font-bold text-elder-text">
              {t.games.gonogo_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.games.gonogo_desc}
            </p>
          </div>

          <div className="w-full py-3 px-4 rounded-xl bg-elder-secondary group-hover:bg-elder-secondaryHover text-white font-bold text-center text-sm shadow-sm">
            {t.games.start_game}
          </div>
        </Link>

        {/* Game 3: Sequence Recall */}
        <Link
          href="/elder/games/sequence"
          className="group p-6 rounded-elder bg-white hover:bg-elder-card border-2 border-elder-border hover:border-elder-primary shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                <Sparkles className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-900 border border-blue-300">
                Working Memory Span
              </span>
            </div>
            <h2 className="text-xl font-bold text-elder-text">
              {t.games.sequence_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.games.sequence_desc}
            </p>
          </div>

          <div className="w-full py-3 px-4 rounded-xl bg-blue-800 hover:bg-blue-900 text-white font-bold text-center text-sm shadow-sm">
            {t.games.start_game}
          </div>
        </Link>

        {/* Game 4: Category Sorting */}
        <Link
          href="/elder/games/sorting"
          className="group p-6 rounded-elder bg-white hover:bg-elder-card border-2 border-elder-border hover:border-elder-primary shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4 select-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-emerald-700/40"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-16 h-16 rounded-2xl bg-teal-100 text-teal-900 flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                <Layers className="w-9 h-9" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-900 border border-teal-300">
                Executive Function
              </span>
            </div>
            <h2 className="text-xl font-bold text-elder-text">
              {t.games.sorting_title}
            </h2>
            <p className="text-sm text-elder-muted mt-1 leading-relaxed">
              {t.games.sorting_desc}
            </p>
          </div>

          <div className="w-full py-3 px-4 rounded-xl bg-teal-800 hover:bg-teal-900 text-white font-bold text-center text-sm shadow-sm">
            {t.games.start_game}
          </div>
        </Link>
      </div>

      <Disclaimer compact />
    </div>
  );
}
