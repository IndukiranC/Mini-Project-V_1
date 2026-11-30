'use client';

import React from 'react';
import Link from 'next/link';
import { Languages, Wifi, WifiOff, HeartHandshake, Brain } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const Header: React.FC = () => {
  const { t, isOnline, language } = useApp();

  return (
    <header className="w-full bg-white border-b-2 border-elder-border py-4 px-4 sm:px-8 shadow-sm select-none">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        {/* App Title / Logo */}
        <Link
          href="/elder"
          className="flex items-center gap-3 focus:outline-none focus:ring-4 focus:ring-emerald-700/40 rounded-xl p-1"
          aria-label="Home"
        >
          <div className="w-12 h-12 rounded-xl bg-elder-primary text-white flex items-center justify-center font-bold text-2xl shadow-sm">
            <Brain className="w-7 h-7 text-amber-300" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl md:text-2xl font-extrabold text-elder-primary tracking-tight">
              {t.app.title}
            </span>
            <span className="text-xs text-elder-muted hidden sm:inline font-medium">
              {t.app.subtitle}
            </span>
          </div>
        </Link>

        {/* Status Badges & Quick Nav */}
        <div className="flex items-center gap-3">
          {/* Offline / Online indicator */}
          <div
            className={`hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                : 'bg-amber-100 text-amber-900 border-amber-300'
            }`}
            role="status"
          >
            {isOnline ? (
              <>
                <Wifi className="w-4 h-4 text-emerald-600" />
                <span>{t.app.online_badge}</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-amber-700" />
                <span>{t.app.offline_badge}</span>
              </>
            )}
          </div>

          {/* Change Language Button */}
          <Link
            href="/language"
            className="flex items-center gap-2 px-4 py-2.5 rounded-elder bg-elder-card hover:bg-amber-100 text-elder-text font-bold text-sm border-2 border-elder-border focus:outline-none focus:ring-4 focus:ring-emerald-700/30 transition-all min-h-[48px]"
            aria-label={t.nav.change_language}
          >
            <Languages className="w-5 h-5 text-elder-primary" />
            <span className="uppercase tracking-wider">{language}</span>
          </Link>

          {/* Caregiver Portal Link */}
          <Link
            href="/caregiver/dashboard"
            className="flex items-center gap-2 px-4 py-2.5 rounded-elder bg-white hover:bg-gray-100 text-elder-primary font-bold text-sm border-2 border-elder-border focus:outline-none focus:ring-4 focus:ring-emerald-700/30 transition-all min-h-[48px]"
            aria-label={t.nav.caregiver}
          >
            <HeartHandshake className="w-5 h-5 text-elder-secondary" />
            <span className="hidden sm:inline">{t.nav.caregiver}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
