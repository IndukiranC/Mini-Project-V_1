'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  Image as ImageIcon,
  FileText,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { BigButton } from '@/components/design-system/BigButton';
import { useApp } from '@/context/AppContext';
import { getAlerts, AlertItem } from '@/lib/api';

export default function CaregiverDashboardPage() {
  const { t, currentUser } = useApp();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);

  const elderId = 'elder-borun-gogoi-001';
  const elderName = 'Borun Gogoi';

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const data = await getAlerts(elderId);
        setAlerts(data);
      } catch (err) {
        console.warn('Could not load alerts:', err);
      } finally {
        setLoadingAlerts(false);
      }
    }
    fetchDashboardData();
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto w-full py-4">
      {/* Caregiver Welcome & Linked Elder Banner */}
      <div className="p-6 rounded-elder bg-white border-2 border-elder-border shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-elder-primary">
            <UserCheck className="w-5 h-5 text-emerald-700" />
            <span>Family Caregiver Portal</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-1">
            {t.caregiver.dashboard_title}
          </h1>
          <p className="text-sm text-elder-muted font-medium mt-1">
            Monitoring profile for <strong className="text-elder-primary">{elderName}</strong> (Assam Region)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/caregiver/login"
            className="px-4 py-2 rounded-xl border border-elder-border text-xs font-bold text-elder-muted hover:bg-gray-100 min-h-[44px] flex items-center"
          >
            Switch Account / Pair Device
          </Link>
        </div>
      </div>

      {/* Non-Diagnostic Medical Disclaimer on Caregiver Dashboard */}
      <Disclaimer />

      {/* Observations & Alerts Section */}
      <Card variant="surface" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg md:text-xl font-bold text-elder-text flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-600" />
            <span>{t.caregiver.active_alerts}</span>
          </h2>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
            {alerts.length} Observation{alerts.length === 1 ? '' : 's'}
          </span>
        </div>

        {loadingAlerts ? (
          <div className="py-8 text-center text-sm text-elder-muted">
            Checking observations...
          </div>
        ) : alerts.length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 flex-shrink-0" />
            <div>
              <div className="font-bold text-sm">Personal Baseline Consistent</div>
              <div className="text-xs text-emerald-800 mt-0.5">{t.caregiver.no_alerts}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="p-4 rounded-xl border-2 border-amber-300 bg-amber-50/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-200 text-amber-900 border border-amber-300">
                      {alert.severity}
                    </span>
                    <span className="text-xs font-semibold text-elder-muted capitalize">
                      Domain: {alert.domain.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-amber-950 leading-relaxed">
                    {alert.explanation}
                  </p>
                </div>
                <div className="text-xs font-bold text-amber-800 bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 whitespace-nowrap self-end sm:self-center">
                  Notice for family review
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Quick Action Cards (Pointers to upcoming stages) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card variant="warm" className="flex flex-col justify-between gap-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-elder-primary flex items-center justify-center text-xl mb-3">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-elder-text">
              {t.caregiver.view_trends}
            </h3>
            <p className="text-xs text-elder-muted mt-1 leading-relaxed">
              Stage 3 Personal Baseline learning curve and practice-effect separation.
            </p>
          </div>
          <div className="text-xs font-semibold text-elder-primary bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 text-center">
            Ready for Stage 3 ML Engine
          </div>
        </Card>

        <Card variant="warm" className="flex flex-col justify-between gap-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center text-xl mb-3">
              <ImageIcon className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-elder-text">
              {t.caregiver.manage_memory}
            </h3>
            <p className="text-xs text-elder-muted mt-1 leading-relaxed">
              Stage 4 Family authoring for approved people, places, and day tasks.
            </p>
          </div>
          <div className="text-xs font-semibold text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 text-center">
            Ready for Stage 4 Memory Assistant
          </div>
        </Card>

        <Card variant="warm" className="flex flex-col justify-between gap-4">
          <div>
            <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center text-xl mb-3">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-base text-elder-text">
              {t.caregiver.export_summary}
            </h3>
            <p className="text-xs text-elder-muted mt-1 leading-relaxed">
              Stage 5 WhatsApp summary and doctor discussion export.
            </p>
          </div>
          <div className="text-xs font-semibold text-blue-900 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 text-center">
            Ready for Stage 5 Polish
          </div>
        </Card>
      </div>
    </div>
  );
}
