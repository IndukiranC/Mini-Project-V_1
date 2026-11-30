'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Gamepad2, Users, CalendarHeart, Volume2, Sparkles, Brain, Compass } from 'lucide-react';
import { IconTile } from '@/components/design-system/IconTile';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import { speakText } from '@/lib/speech';

export default function ElderHomePage() {
  const router = useRouter();
  const { t, language } = useApp();

  const handlePlayVoiceGreeting = () => {
    const text = `${t.elder_home.greeting}. ${t.elder_home.question}`;
    speakText(text, language);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full py-4">
      {/* Warm Welcoming Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 rounded-elder bg-white border-2 border-elder-border shadow-sm">
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-2 text-elder-secondary font-bold text-sm uppercase tracking-wider">
            <Brain className="w-5 h-5" />
            <span>Neuro-Play Companion</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-1">
            {t.elder_home.greeting}
          </h1>
          <p className="text-base text-elder-muted font-medium mt-1">
            {t.elder_home.question}
          </p>
        </div>

        {/* Read aloud greeting button */}
        <button
          type="button"
          onClick={handlePlayVoiceGreeting}
          className="flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-100 hover:bg-emerald-200 text-elder-primary font-bold border border-emerald-300 shadow-sm cursor-pointer min-h-touch focus:outline-none focus:ring-4 focus:ring-emerald-700/30"
          aria-label={t.nav.read_aloud}
        >
          <Volume2 className="w-6 h-6" />
          <span className="text-sm">{t.nav.read_aloud}</span>
        </button>
      </div>

      {/* 3 Giant Elderly-First Navigation Tiles */}
      <div className="flex flex-col gap-5">
        {/* Tile 1: Play Cognitive Games */}
        <IconTile
          title={t.elder_home.tile_play_title}
          description={t.elder_home.tile_play_desc}
          icon={<Gamepad2 className="w-10 h-10 md:w-12 md:h-12" />}
          accentColor="#1B4D3E"
          onClick={() => {
            router.push('/elder/games');
          }}
          badge="Play Now"
        />

        {/* Tile 2: My People (Family memory assistant) */}
        <IconTile
          title={t.elder_home.tile_people_title}
          description={t.elder_home.tile_people_desc}
          icon={<Users className="w-10 h-10 md:w-12 md:h-12" />}
          accentColor="#C86D2C"
          onClick={() => {
            router.push('/elder/people');
          }}
          badge="Photos & Voices"
        />

        {/* Tile 3: My Day (Reminders & peaceful moments) */}
        <IconTile
          title={t.elder_home.tile_day_title}
          description={t.elder_home.tile_day_desc}
          icon={<CalendarHeart className="w-10 h-10 md:w-12 md:h-12" />}
          accentColor="#2B6CB0"
          onClick={() => {
            router.push('/elder/day');
          }}
          badge="Today"
        />

        {/* Tile 4: Cherished Places (Reminiscence) */}
        <IconTile
          title="Cherished Places (মোৰ ঠাইসমূহ)"
          description="Peaceful reminiscence of ancestral tea gardens, Brahmaputra valley, and cultural heritage."
          icon={<Compass className="w-10 h-10 md:w-12 md:h-12" />}
          accentColor="#15803D"
          onClick={() => {
            router.push('/elder/places');
          }}
          badge="Memories"
        />
      </div>

      {/* Non-Diagnostic Medical Disclaimer on Elder Screen */}
      <Disclaimer compact />
    </div>
  );
}
