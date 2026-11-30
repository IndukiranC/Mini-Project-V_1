'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function RootPage() {
  const router = useRouter();
  const { hasConsented } = useApp();

  useEffect(() => {
    const langSet = localStorage.getItem('neuro_language');
    if (!langSet) {
      router.replace('/language');
    } else if (!hasConsented) {
      router.replace('/consent');
    } else {
      router.replace('/elder');
    }
  }, [hasConsented, router]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 rounded-full border-4 border-elder-primary border-t-transparent animate-spin mb-4" />
      <p className="text-xl font-bold text-elder-primary">Neuro-Play...</p>
    </div>
  );
}
