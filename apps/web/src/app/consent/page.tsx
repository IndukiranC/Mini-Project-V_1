'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { ConsentSheet } from '@/components/design-system/ConsentSheet';
import { useApp } from '@/context/AppContext';
import { submitConsent } from '@/lib/api';

export default function ConsentPage() {
  const router = useRouter();
  const { language, setHasConsented, currentUser } = useApp();

  const handleAccept = async () => {
    setHasConsented(true);

    // If online, record to backend API asynchronously
    try {
      const elderId = currentUser?.id || 'elder-borun-gogoi-001';
      await submitConsent(elderId, language);
    } catch (e) {
      // Offline fallback: consent flag is already recorded in local state and localStorage
      console.log('Consent saved locally in offline store.');
    }

    router.push('/elder');
  };

  const handleDecline = () => {
    // If declined, return back to language or offline page
    router.push('/language');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-4">
      <ConsentSheet onAccept={handleAccept} onDecline={handleDecline} />
    </div>
  );
}
