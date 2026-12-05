'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import translations, { LanguageCode, Translations } from '@ps26003/i18n';
import { User } from '@/lib/api';

interface AppContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: Translations;
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isOnline: boolean;
  hasConsented: boolean;
  setHasConsented: (val: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [hasConsented, setHasConsented] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedLang = localStorage.getItem('neuro_language') as LanguageCode;
      if (savedLang && ['en', 'hi', 'kn', 'ta', 'te', 'as', 'lus'].includes(savedLang)) {
        setLanguageState(savedLang);
      }
      const savedConsent = localStorage.getItem('neuro_consent_granted');
      if (savedConsent === 'true') {
        setHasConsented(true);
      }
      const savedUser = localStorage.getItem('neuro_current_user');
      if (savedUser) {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch {}
      }

      setIsOnline(navigator.onLine);
      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('neuro_language', lang);
    }
  };

  const handleSetUser = (user: User | null) => {
    setCurrentUser(user);
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('neuro_current_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('neuro_current_user');
      }
    }
  };

  const handleSetConsented = (val: boolean) => {
    setHasConsented(val);
    if (typeof window !== 'undefined') {
      localStorage.setItem('neuro_consent_granted', val ? 'true' : 'false');
    }
  };

  const t = translations[language] || translations.en;

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        currentUser,
        setCurrentUser: handleSetUser,
        isOnline,
        hasConsented,
        setHasConsented: handleSetConsented
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
