'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { MapPin, Volume2, ArrowLeft, Trees, Compass } from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import { speakText } from '@/lib/speech';
import { getMemoryItems, MemoryItem } from '@/lib/api';

const PLACES = [
  {
    id: 'pl1',
    name: 'Jorhat Ancestral Tea Garden (যোৰহাট চাহ বাগিচা)',
    region: 'Jorhat, Assam',
    body: 'Where you dedicated 35 years managing the golden leaf harvests under the gentle rain. The smell of green tea leaves and red soil always brought you joy.',
    audioText: 'যোৰহাট চাহ বাগিচা, য’ত আপুনি ৩৫ বছৰ সুন্দৰ সোণালী দুটি পাত এটি কুঁহিৰ কাম কৰিছিল। সেউজীয়া বাগিচাৰ স্মৃতি চিৰসেউজ।',
    iconColor: '#1B4D3E',
  },
  {
    id: 'pl2',
    name: 'Rongali Bihu Ground (ৰঙালী বিহু বাকৰি)',
    region: 'Brahmaputra Valley',
    body: 'The festive open field where every Bohag Bihu you played the pepa and dhol while the children and family celebrated with pitha and laru.',
    audioText: 'ৰঙালী বিহুৰ বাকৰি, য’ত প্ৰতিটো ব’হাগত আপুনি পেঁপা আৰু ঢোল বজাই পৰিয়ালৰ সকলোৰে লগত আনন্দ কৰিছিল।',
    iconColor: '#C86D2C',
  },
  {
    id: 'pl3',
    name: 'Kaziranga Grasslands (কাজিৰঙা)',
    region: 'Golaghat, Assam',
    body: 'The historic grassland sanctuary of the one-horned rhino and wild elephants. A sacred treasure of the North East that you visited with family.',
    audioText: 'কাজিৰঙাৰ ঘাঁহনি আৰু এশিঙীয়া গঁড়ৰ দেশ। আমাৰ অসমৰ গৌৰৱ য’লৈ আপুনি পৰিয়ালৰ লগত গৈছিল।',
    iconColor: '#1E40AF',
  },
];

export default function MyPlacesPage() {
  const { t, language } = useApp();
  const [places, setPlaces] = useState(PLACES);

  useEffect(() => {
    getMemoryItems('elder-borun-gogoi-001').then((items: MemoryItem[]) => {
      const customPlaces = items
        .filter((item) => item.kind === 'place')
        .map((item, idx) => ({
          id: item.id || `custom-place-${idx}`,
          name: item.title,
          region: 'Family Cherished Place',
          body: item.body,
          audioText: `${item.title}. ${item.body}`,
          iconColor: '#1B4D3E',
        }));
      if (customPlaces.length > 0) {
        setPlaces([...customPlaces, ...PLACES]);
      }
    });
  }, []);

  const handleSpeak = (text: string) => {
    speakText(text, language);
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full py-2">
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
              <Compass className="w-4 h-4" />
              <span>Reminiscence Journey</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-0.5">
              Cherished Places (মোৰ ঠাইসমূহ)
            </h1>
            <p className="text-sm text-elder-muted font-medium mt-1">
              Peaceful memories of tea estates, rivers, and cultural homes.
            </p>
          </div>
        </div>
      </div>

      {/* Places Cards */}
      <div className="flex flex-col gap-5">
        {places.map((place) => (
          <Card key={place.id} variant="surface" className="flex flex-col sm:flex-row items-start gap-5">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0 border-2 border-elder-border shadow-inner bg-emerald-50"
            >
              <Trees className="w-10 h-10" style={{ color: place.iconColor }} />
            </div>

            <div className="flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl md:text-2xl font-extrabold text-elder-text">
                    {place.name}
                  </h2>
                </div>
                <div className="text-sm font-bold text-elder-secondary mt-0.5">
                  {place.region}
                </div>
                <p className="text-base text-elder-muted mt-2 leading-relaxed">
                  {place.body}
                </p>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleSpeak(place.audioText)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-elder-primary font-bold text-sm border border-emerald-300 transition-all min-h-[52px] cursor-pointer focus:ring-4 focus:ring-emerald-700/30"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Listen to story</span>
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Disclaimer compact />
    </div>
  );
}
