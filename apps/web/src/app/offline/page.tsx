'use client';

import React from 'react';
import Link from 'next/link';
import { WifiOff, Home } from 'lucide-react';
import { BigButton } from '@/components/design-system/BigButton';
import { Card } from '@/components/design-system/Card';

export default function OfflinePage() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-8 px-4 text-center">
      <Card variant="warm" className="max-w-xl mx-auto flex flex-col items-center gap-6 p-8">
        <div className="w-20 h-20 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-3xl">
          <WifiOff className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-elder-text">
            Offline Mode Active
          </h1>
          <p className="text-sm text-elder-muted leading-relaxed">
            Neuro-Play is fully offline-first. All your games, memories, and interaction timings are safely saved on this tablet and will automatically sync when a connection is restored.
          </p>
        </div>

        <Link href="/elder" className="w-full">
          <BigButton variant="primary" icon={<Home className="w-6 h-6" />}>
            Return to Elder Home
          </BigButton>
        </Link>
      </Card>
    </div>
  );
}
