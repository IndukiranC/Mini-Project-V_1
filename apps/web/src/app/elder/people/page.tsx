'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Users, Volume2, ArrowLeft, Heart, MessageCircle, HelpCircle } from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import { speakText, stopSpeaking } from '@/lib/speech';
import { getMemoryItems, MemoryItem } from '@/lib/api';

const DEFAULT_PEOPLE = [
  {
    id: 'p1',
    name: 'Ananya Gogoi (মাজনী)',
    relationship: 'Daughter / জীয়ৰী',
    body: 'Your eldest daughter. She lives in Guwahati and calls you every evening at 6:00 PM. She loves bringing you fresh Assam CTC tea.',
    voiceText: 'নমস্কাৰ দেউতা, মই অনন্যা। আশা কৰোঁ আপোনাৰ দিনটো শুভ আৰু শান্তিময় হৈছে। সন্ধিয়া ৬ বজাত কথা পাতিম!',
    avatarBg: '#E8F5E9',
    badge: 'Calls at 6 PM',
  },
  {
    id: 'p2',
    name: 'Arunabh Gogoi (নাতিল\'ৰা)',
    relationship: 'Grandson / নাতি',
    body: 'Your 9-year-old grandson. He loves listening to your stories about the Brahmaputra river and playing the Bihu dhol.',
    voiceText: 'ককা, মই অৰুণভ! মোক ব্ৰহ্মপুত্ৰৰ নাওৰ সাধুটো ক’ব লাগিব দেই!',
    avatarBg: '#FFF8E1',
    badge: 'Grandson',
  },
  {
    id: 'p3',
    name: 'Dr. Mukul Sharma',
    relationship: 'Family Physician / চিকিৎসক',
    body: 'Your trusted family doctor in Jorhat for over 20 years. Always reminds you to take your warm water and morning walk.',
    voiceText: 'বৰুণ দা, পুৱাৰ খোজ কঢ়া আৰু সময়মতে চাহ-পানী খোৱাটো সদায় মনত ৰাখিব।',
    avatarBg: '#E0F2F1',
    badge: 'Doctor',
  },
];

export default function MyPeoplePage() {
  const { t, language } = useApp();
  const [people, setPeople] = useState(DEFAULT_PEOPLE);
  const [activeQuestion, setActiveQuestion] = useState<string | null>(null);

  useEffect(() => {
    getMemoryItems('elder-borun-gogoi-001').then((items: MemoryItem[]) => {
      const customPeople = items
        .filter((item) => item.kind === 'person')
        .map((item, idx) => ({
          id: item.id || `custom-person-${idx}`,
          name: item.title,
          relationship: 'Family / Loved One',
          body: item.body,
          voiceText: `${item.title}. ${item.body}`,
          avatarBg: '#E8F5E9',
          badge: 'Family Note',
        }));
      if (customPeople.length > 0) {
        const existingTitles = new Set(DEFAULT_PEOPLE.map((p) => p.name.toLowerCase()));
        const uniqueCustom = customPeople.filter(
          (cp) => !existingTitles.has(cp.name.toLowerCase())
        );
        setPeople([...uniqueCustom, ...DEFAULT_PEOPLE]);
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
              <Users className="w-4 h-4" />
              <span>Memory Assistant</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-0.5">
              {t.elder_home.tile_people_title}
            </h1>
            <p className="text-sm text-elder-muted font-medium mt-1">
              {t.elder_home.tile_people_desc}
            </p>
          </div>
        </div>
      </div>

      {/* People Cards */}
      <div className="flex flex-col gap-5">
        {people.map((person) => (
          <Card key={person.id} variant="surface" className="flex flex-col sm:flex-row items-start gap-5">
            {/* Avatar / Portrait placeholder */}
            <div
              className="w-24 h-24 rounded-2xl flex items-center justify-center text-3xl font-bold flex-shrink-0 border-2 border-elder-border shadow-inner"
              style={{ backgroundColor: person.avatarBg }}
            >
              <Heart className="w-12 h-12 text-elder-primary" />
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl md:text-2xl font-extrabold text-elder-text">
                    {person.name}
                  </h2>
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                    {person.badge}
                  </span>
                </div>
                <div className="text-sm font-bold text-elder-secondary mt-0.5">
                  {person.relationship}
                </div>
                <p className="text-base text-elder-muted mt-2 leading-relaxed">
                  {person.body}
                </p>
              </div>

              {/* Action Buttons: Listen & Ask */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleSpeak(`${person.name}. ${person.body}`)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-100 hover:bg-emerald-200 text-elder-primary font-bold text-sm border border-emerald-300 transition-all min-h-[52px] cursor-pointer focus:ring-4 focus:ring-emerald-700/30"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>Listen to details</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSpeak(person.voiceText)}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm border border-amber-300 transition-all min-h-[52px] cursor-pointer focus:ring-4 focus:ring-amber-700/30"
                >
                  <MessageCircle className="w-5 h-5 text-amber-700" />
                  <span>Personal message</span>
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
