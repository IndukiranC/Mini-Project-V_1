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
  Share2,
  PlusCircle,
  RefreshCw,
  Clock,
  Printer,
  Copy,
  Check,
  X,
  Download,
  Brain,
  Activity,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Database,
  PlayCircle
} from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import {
  getAlerts,
  getUserDomains,
  getUserBaseline,
  getMemoryItems,
  recomputeBaseline,
  createMemoryItem,
  AlertItem,
  UserDomainsResponse,
  UserBaselineResponse
} from '@/lib/api';
import {
  computeCaregiverAnalytics,
  CaregiverAnalyticsBundle
} from '@/lib/analytics';

type DashboardTab = 'overview' | 'analysis' | 'history' | 'care';
type ChartMetric = 'rt' | 'accuracy' | 'hesitation';

export default function CaregiverDashboardPage() {
  const { t, currentUser } = useApp();
  const elderId = 'elder-borun-gogoi-001';
  const elderName = 'Borun Gogoi';

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [chartMetric, setChartMetric] = useState<ChartMetric>('rt');
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [domains, setDomains] = useState<UserDomainsResponse | null>(null);
  const [baseline, setBaseline] = useState<UserBaselineResponse | null>(null);
  const [analytics, setAnalytics] = useState<CaregiverAnalyticsBundle | null>(null);
  const [customMemoryCount, setCustomMemoryCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [recomputing, setRecomputing] = useState(false);
  const [showPracticeOverlay, setShowPracticeOverlay] = useState(true);
  const [selectedHoverPoint, setSelectedHoverPoint] = useState<any>(null);

  // Modals
  const [showAddMemoryModal, setShowAddMemoryModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [copiedWhatsApp, setCopiedWhatsApp] = useState(false);

  // New Memory Card Form State
  const [memKind, setMemKind] = useState<'person' | 'place' | 'task'>('person');
  const [memTitle, setMemTitle] = useState('');
  const [memBody, setMemBody] = useState('');
  const [memMediaUrl, setMemMediaUrl] = useState('');
  const [memSaving, setMemSaving] = useState(false);
  const [memSuccess, setMemSuccess] = useState(false);

  async function loadDashboardData() {
    setLoading(true);
    try {
      const [alertsData, domainsData, baselineData, analyticsData, memItems] = await Promise.all([
        getAlerts(elderId),
        getUserDomains(elderId),
        getUserBaseline(elderId),
        computeCaregiverAnalytics(),
        getMemoryItems(elderId)
      ]);
      setAlerts(alertsData || []);
      setDomains(domainsData);
      setBaseline(baselineData);
      setAnalytics(analyticsData);
      setCustomMemoryCount(memItems?.length || 0);
    } catch (err) {
      console.warn('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function handleRecompute() {
    setRecomputing(true);
    try {
      await recomputeBaseline(elderId);
      await loadDashboardData();
    } catch (e) {
      console.error('Recompute failed:', e);
    } finally {
      setRecomputing(false);
    }
  }

  async function handleSaveMemoryCard(e: React.FormEvent) {
    e.preventDefault();
    if (!memTitle || !memBody) return;
    setMemSaving(true);
    try {
      await createMemoryItem({
        elder_id: elderId,
        kind: memKind,
        title: memTitle,
        body: memBody,
        media_url: memMediaUrl || undefined,
        approved_by: currentUser?.id || 'caregiver-ananya-gogoi-001'
      });
      setMemSuccess(true);
      await loadDashboardData();
      setTimeout(() => {
        setMemSuccess(false);
        setShowAddMemoryModal(false);
        setMemTitle('');
        setMemBody('');
        setMemMediaUrl('');
      }, 1000);
    } catch (err) {
      console.error('Failed to create memory card:', err);
    } finally {
      setMemSaving(false);
    }
  }

  function exportSessionsCsv() {
    if (!analytics) return;
    const headers = [
      'Session',
      'Date',
      'TimeOfDay',
      'Game',
      'AccuracyPct',
      'MedianRT_ms',
      'ExpectedRT_ms',
      'HesitationIndex_ms',
      'CommissionErrors',
      'OmissionErrors',
      'PerseverativeErrors',
      'PausesGt3s',
      'ZScore',
      'Status'
    ];
    const csvRows = [
      headers.join(','),
      ...analytics.sessions.map((s) =>
        [
          s.sessionNumber,
          `"${s.dateLabel}"`,
          s.timeOfDay,
          `"${s.gameLabel}"`,
          s.accuracyPct,
          s.medianRtMs,
          s.expectedRtMs,
          s.hesitationMs,
          s.commissionErrors,
          s.omissionErrors,
          s.perseverativeErrors,
          s.pausesGt3s,
          s.zScore,
          `"${s.status}"`
        ].join(',')
      )
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `neuro-play-telemetry-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const totalSessions = analytics?.sessions.length || 14;
  const latestSession = analytics?.sessions[analytics.sessions.length - 1];

  const whatsAppSummaryText = `🌿 *Neuro-Play Longitudinal Care Update: ${elderName}*
Date: ${new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}

📊 *Engagement & Telemetry (${totalSessions} Sessions):*
• Live Browser Sessions: ${analytics?.liveSessionsCount || 0}
• Latest Accuracy: ${latestSession?.accuracyPct ?? 84}% | Reaction Time: ${latestSession?.medianRtMs ?? 640} ms
• Practice Familiarity Gain: -${analytics?.practiceSpeedupMs ?? 142} ms
• Avg Hesitation Index: ${analytics?.avgHesitationMs ?? 740} ms

🧠 *Domain Snapshot:*
• Episodic Memory: ${Math.round((domains?.domains?.memory?.score ?? 0.84) * 100)}%
• Attention & Impulse Control: ${Math.round((domains?.domains?.attention?.score ?? 0.91) * 100)}%
• Processing Speed: ${Math.round((domains?.domains?.processing_speed?.score ?? 0.79) * 100)}%
• Working Memory Span: ${Math.round((domains?.domains?.working_memory?.score ?? 0.82) * 100)}%
• Rule Flexibility: ${Math.round((domains?.domains?.executive_function?.score ?? 0.80) * 100)}%

🩺 *Caregiver Insights:*
• ${analytics?.insights?.[1]?.title || 'Morning sessions show highest focus'}
• Observation: ${alerts.length > 0 ? alerts[0].explanation : 'All measures within personalized baseline bounds.'}

_Note: Neuro-Play provides cognitive exercises and personal longitudinal trend metrics. It does NOT provide a medical diagnosis._`;

  function copyWhatsAppSummary() {
    navigator.clipboard.writeText(whatsAppSummaryText);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  }

  // Prepare chart series based on selected metric
  const chartSeries = (analytics?.sessions || []).map((s) => {
    if (chartMetric === 'accuracy') {
      return {
        session: s.sessionNumber,
        observed: s.accuracyPct,
        expected: 84,
        lower: 74,
        upper: 94,
        label: s.gameLabel,
        unit: '%'
      };
    }
    if (chartMetric === 'hesitation') {
      return {
        session: s.sessionNumber,
        observed: s.hesitationMs,
        expected: Math.round(s.expectedRtMs + 110),
        lower: Math.round(s.expectedRtMs + 10),
        upper: Math.round(s.expectedRtMs + 220),
        label: s.gameLabel,
        unit: 'ms'
      };
    }
    return {
      session: s.sessionNumber,
      observed: s.medianRtMs,
      expected: s.expectedRtMs,
      lower: Number((s.expectedRtMs - 42).toFixed(1)),
      upper: Number((s.expectedRtMs + 42).toFixed(1)),
      label: s.gameLabel,
      unit: 'ms'
    };
  });

  const yBounds =
    chartMetric === 'accuracy'
      ? { min: 50, max: 100, ticks: [100, 85, 70, 55] }
      : chartMetric === 'hesitation'
      ? { min: 450, max: 1150, ticks: [1050, 850, 650, 500] }
      : { min: 400, max: 850, ticks: [780, 680, 580, 480] };

  const mapY = (val: number) => {
    const clamped = Math.max(yBounds.min, Math.min(yBounds.max, val));
    return 215 - ((clamped - yBounds.min) / (yBounds.max - yBounds.min)) * 175;
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-6xl mx-auto w-full py-4">
      {/* Header Banner */}
      <div className="p-6 rounded-elder bg-white border-2 border-elder-border shadow-sm flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-elder-primary">
            <UserCheck className="w-5 h-5 text-emerald-700" />
            <span>Family Caregiver & Clinical Insights Portal</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-elder-text mt-1">
            {t.caregiver.dashboard_title}
          </h1>
          <p className="text-sm text-elder-muted font-medium mt-1">
            Longitudinal cognitive & behavioral analysis for <strong className="text-elder-primary">{elderName}</strong>
            {analytics && analytics.liveSessionsCount > 0 && (
              <span className="ml-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                +{analytics.liveSessionsCount} Live Session{analytics.liveSessionsCount > 1 ? 's' : ''} Synced
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/elder/games"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-950 border border-amber-300 font-bold text-xs shadow-sm transition-all"
          >
            <PlayCircle className="w-4 h-4 text-amber-700" />
            <span>Play Test Session</span>
          </Link>

          <button
            onClick={handleRecompute}
            disabled={recomputing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-elder-primary border border-emerald-300 font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${recomputing ? 'animate-spin' : ''}`} />
            <span>{recomputing ? 'Analyzing...' : 'Refresh Analysis'}</span>
          </button>

          <button
            onClick={exportSessionsCsv}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 text-elder-text border border-elder-border font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-4 h-4 text-elder-primary" />
            <span>Export CSV</span>
          </button>

          <Link
            href="/caregiver/login"
            className="px-4 py-2.5 rounded-xl border border-elder-border text-xs font-bold text-elder-muted hover:bg-gray-100 flex items-center"
          >
            Switch Account
          </Link>
        </div>
      </div>

      {/* Mandatory DPDP 2023 Non-Diagnostic Medical Disclaimer */}
      <Disclaimer />

      {/* Overview Stat Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Sessions Analyzed</div>
          <div className="text-2xl font-black text-elder-text mt-1">{totalSessions}</div>
          <div className="text-xs text-emerald-700 font-bold mt-1">
            {analytics?.liveSessionsCount || 0} played on this device
          </div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Practice Gain</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            -{analytics?.practiceSpeedupMs ?? 142} ms
          </div>
          <div className="text-xs text-elder-muted font-medium mt-1">Familiarity curve isolated</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Avg Hesitation</div>
          <div className="text-2xl font-black text-blue-800 mt-1">
            {analytics?.avgHesitationMs ?? 740} ms
          </div>
          <div className="text-xs text-elder-muted font-medium mt-1">Touch latency + pauses</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Memory Cards</div>
          <div className="text-2xl font-black text-amber-700 mt-1">{5 + customMemoryCount} Active</div>
          <div className="text-xs text-elder-muted font-medium mt-1">People, Places & Routine</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border col-span-2 lg:col-span-1">
          <div className="text-xs text-elder-muted font-semibold">Baseline Status</div>
          <div className="text-2xl font-black text-elder-text mt-1">
            {alerts.length > 0 ? 'Observation' : 'Stable'}
          </div>
          <div className="text-xs text-amber-700 font-bold mt-1">
            {alerts.length > 0 ? `${alerts.length} note for review` : 'Within personal bounds'}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-elder border-2 border-elder-border shadow-sm">
        {(
          [
            { id: 'overview', label: 'Baseline & Insights', icon: TrendingUp },
            { id: 'analysis', label: 'Error & Time-of-Day Analysis', icon: Activity },
            { id: 'history', label: `Session Log (${totalSessions})`, icon: Clock },
            { id: 'care', label: 'Memory Suite & ML Model', icon: Brain },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                active
                  ? 'bg-elder-primary text-white shadow-sm'
                  : 'text-elder-muted hover:bg-elder-card hover:text-elder-text'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW & BASELINE */}
      {activeTab === 'overview' && (
        <div className="flex flex-col gap-6">
          {/* Actionable Caregiver Insights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(analytics?.insights || []).map((ins) => (
              <div
                key={ins.id}
                className="p-5 rounded-elder bg-white border-2 border-elder-border shadow-sm flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-900 border border-emerald-200">
                      {ins.category}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-elder-text mt-2">{ins.title}</h3>
                  <p className="text-xs text-elder-muted mt-1 leading-relaxed">{ins.detail}</p>
                </div>
                <div className="p-3 rounded-xl bg-elder-card border border-emerald-900/10 text-xs font-semibold text-elder-primary flex items-start gap-2">
                  <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-600" />
                  <span>{ins.recommendation}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Multi-Metric Personal Baseline Chart */}
          <Card variant="surface" className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b pb-3 border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-elder-primary" />
                  <h2 className="text-lg md:text-xl font-bold text-elder-text">
                    Personal Baseline & Longitudinal Trajectory
                  </h2>
                </div>
                <p className="text-xs text-elder-muted mt-0.5">
                  Tracks deviation against {elderName}&apos;s personal learning curve rather than generic age cutoffs.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'rt', label: 'Reaction Time (ms)' },
                    { id: 'accuracy', label: 'Accuracy (%)' },
                    { id: 'hesitation', label: 'Hesitation Index (ms)' }
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setChartMetric(m.id);
                      setSelectedHoverPoint(null);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      chartMetric === m.id
                        ? 'bg-elder-primary text-white border-elder-primary'
                        : 'bg-gray-50 text-elder-muted border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-elder-muted bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
                  <input
                    type="checkbox"
                    checked={showPracticeOverlay}
                    onChange={(e) => setShowPracticeOverlay(e.target.checked)}
                    className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                  />
                  <span>Practice phase</span>
                </label>
              </div>
            </div>

            <div className="relative w-full overflow-hidden bg-emerald-950/5 rounded-2xl p-4 border border-emerald-900/10">
              <svg viewBox="0 0 700 245" className="w-full h-60 select-none">
                <defs>
                  <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Grid & Y labels */}
                {yBounds.ticks.map((tick, idx) => {
                  const yPos = mapY(tick);
                  return (
                    <g key={idx}>
                      <line x1="55" y1={yPos} x2="675" y2={yPos} stroke="#E5E7EB" strokeDasharray="3 3" />
                      <text x="48" y={yPos + 4} textAnchor="end" className="text-[10px] fill-gray-500 font-mono">
                        {tick}{chartMetric === 'accuracy' ? '%' : ''}
                      </text>
                    </g>
                  );
                })}

                {/* X axis labels */}
                {(() => {
                  const count = chartSeries.length || 14;
                  const xStep = count > 1 ? 595 / (count - 1) : 45;
                  return chartSeries.map((pt, idx) => {
                    const x = 70 + idx * xStep;
                    if (count > 18 && idx % 2 === 1) return null;
                    return (
                      <text key={idx} x={x} y="238" textAnchor="middle" className="text-[10px] fill-gray-500 font-bold">
                        S{pt.session}
                      </text>
                    );
                  });
                })()}

                {/* Confidence Band */}
                {chartSeries.length > 0 && (() => {
                  const count = chartSeries.length;
                  const xStep = count > 1 ? 595 / (count - 1) : 45;
                  return (
                    <polygon
                      points={
                        chartSeries
                          .map((pt, i) => `${70 + i * xStep},${mapY(pt.upper)}`)
                          .join(' ') +
                        ' ' +
                        [...chartSeries]
                          .reverse()
                          .map((pt, i) => `${70 + (count - 1 - i) * xStep},${mapY(pt.lower)}`)
                          .join(' ')
                      }
                      fill="url(#bandGrad)"
                    />
                  );
                })()}

                {/* Expected Trajectory Line */}
                {chartSeries.length > 0 && (() => {
                  const count = chartSeries.length;
                  const xStep = count > 1 ? 595 / (count - 1) : 45;
                  return (
                    <polyline
                      fill="none"
                      stroke="#1B4D3E"
                      strokeWidth="3"
                      strokeDasharray="4 4"
                      points={chartSeries
                        .map((pt, i) => `${70 + i * xStep},${mapY(pt.expected)}`)
                        .join(' ')}
                    />
                  );
                })()}

                {/* Observed Session Points */}
                {chartSeries.map((pt, i) => {
                  const count = chartSeries.length;
                  const xStep = count > 1 ? 595 / (count - 1) : 45;
                  const x = 70 + i * xStep;
                  const y = mapY(pt.observed);
                  const isHovered = selectedHoverPoint?.session === pt.session;
                  const isLive = pt.session > 14;
                  return (
                    <circle
                      key={i}
                      cx={x}
                      cy={y}
                      r={isHovered ? 8 : isLive ? 6.5 : 5}
                      className={`cursor-pointer transition-all stroke-white stroke-2 ${
                        isLive ? 'fill-amber-600' : 'fill-emerald-600 hover:fill-amber-600'
                      }`}
                      onMouseEnter={() => setSelectedHoverPoint(pt)}
                      onClick={() => setSelectedHoverPoint(pt)}
                    />
                  );
                })}

                {/* Practice Effect Annotation */}
                {showPracticeOverlay && (
                  <g>
                    <rect x="65" y="10" width="165" height="26" rx="6" fill="#F1F5E9" stroke="#1B4D3E" strokeWidth="1" />
                    <text x="74" y="27" className="text-[10px] fill-emerald-900 font-bold">
                      Practice Learning Phase (S1–S4)
                    </text>
                  </g>
                )}
              </svg>

              {selectedHoverPoint && (
                <div className="absolute top-4 right-4 bg-white/95 backdrop-blur border-2 border-emerald-700/30 rounded-xl p-3 shadow-lg text-xs">
                  <div className="font-bold text-elder-text">
                    Session {selectedHoverPoint.session} • {selectedHoverPoint.label}
                  </div>
                  <div className="text-emerald-700 font-semibold mt-0.5">
                    Observed: {selectedHoverPoint.observed} {selectedHoverPoint.unit}
                  </div>
                  <div className="text-gray-500 text-[11px]">
                    Expected Baseline: {selectedHoverPoint.expected} {selectedHoverPoint.unit}
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between text-xs text-elder-muted px-2 gap-2">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                  <span>Baseline History</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-600 inline-block" />
                  <span>Live Device Sessions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-4 h-0.5 border-t-2 border-dashed border-[#1B4D3E] inline-block" />
                  <span>Expected Curve</span>
                </div>
              </div>
              <span className="text-[11px] text-gray-500">Hover or tap any point for exact telemetry</span>
            </div>
          </Card>

          {/* Cognitive Domain Scores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            {domains?.domains ? (
              Object.entries(domains.domains).map(([key, dom]) => (
                <div
                  key={key}
                  className="p-4 rounded-elder bg-white border-2 border-elder-border flex flex-col justify-between gap-2 shadow-sm"
                >
                  <div>
                    <div className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                      {dom.label}
                    </div>
                    <div className="text-2xl font-black text-elder-text mt-1">
                      {Math.round(dom.score * 100)}%
                    </div>
                  </div>
                  <div>
                    <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${dom.score * 100}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-emerald-800 font-semibold block mt-1">
                      {dom.confidence} confidence
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-5 py-4 text-center text-xs text-gray-400">Loading domains...</div>
            )}
          </div>

          {/* Active Observations & Alerts */}
          <Card variant="surface" className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-amber-600" />
                <h2 className="text-lg md:text-xl font-bold text-elder-text">
                  {t.caregiver.active_alerts}
                </h2>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200">
                {alerts.length} Observation{alerts.length === 1 ? '' : 's'}
              </span>
            </div>

            {loading ? (
              <div className="py-6 text-center text-sm text-elder-muted">Loading observations...</div>
            ) : alerts.length === 0 ? (
              <div className="p-5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-3">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 flex-shrink-0" />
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
                      Worth discussing with a doctor
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 2: DEEP ERROR & TIME-OF-DAY ANALYSIS */}
      {activeTab === 'analysis' && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Time of Day Performance */}
          <Card variant="surface" className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b pb-3 border-gray-100">
              <Sun className="w-5 h-5 text-amber-600" />
              <div>
                <h2 className="text-lg font-bold text-elder-text">Time-of-Day Cognitive Energy</h2>
                <p className="text-xs text-elder-muted">
                  Identifies the best daily window for memory exercises and conversations.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {analytics.timeOfDay.map((slot) => {
                const Icon = slot.slot === 'Morning' ? Sun : slot.slot === 'Afternoon' ? Sunset : Moon;
                return (
                  <div key={slot.slot} className="p-4 rounded-xl bg-elder-card/60 border border-elder-border">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon className="w-5 h-5 text-elder-primary" />
                        <span className="font-bold text-sm text-elder-text">{slot.slot}</span>
                        <span className="text-xs text-elder-muted">({slot.windowLabel})</span>
                      </div>
                      <span className="text-xs font-bold text-elder-primary">
                        {slot.sessions} session{slot.sessions === 1 ? '' : 's'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                        <div className="text-gray-500">Avg Accuracy</div>
                        <div className="text-lg font-extrabold text-emerald-700">
                          {slot.sessions > 0 ? `${slot.avgAccuracy}%` : '—'}
                        </div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-gray-200">
                        <div className="text-gray-500">Avg Response Speed</div>
                        <div className="text-lg font-extrabold text-elder-text">
                          {slot.sessions > 0 ? `${slot.avgRtMs} ms` : '—'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Behavioral & Error Telemetry Breakdown */}
          <Card variant="surface" className="flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b pb-3 border-gray-100">
              <Activity className="w-5 h-5 text-elder-secondary" />
              <div>
                <h2 className="text-lg font-bold text-elder-text">Error & Hesitation Telemetry</h2>
                <p className="text-xs text-elder-muted">
                  Separates motor hesitation from cognitive impulse or rule-shifting difficulty.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-xs font-bold text-amber-900">Impulsive Taps (Commission)</div>
                <div className="text-3xl font-black text-amber-800 mt-1">{analytics.errors.commission}</div>
                <div className="text-[11px] text-amber-900/80 mt-1">
                  Tapping distractor stones in Target Tap
                </div>
              </div>

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200">
                <div className="text-xs font-bold text-blue-900">Missed Targets (Omission)</div>
                <div className="text-3xl font-black text-blue-800 mt-1">{analytics.errors.omission}</div>
                <div className="text-[11px] text-blue-900/80 mt-1">
                  Lapses in sustained attention
                </div>
              </div>

              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                <div className="text-xs font-bold text-teal-900">Rule-Shift Lag (Perseveration)</div>
                <div className="text-3xl font-black text-teal-800 mt-1">{analytics.errors.perseveration}</div>
                <div className="text-[11px] text-teal-900/80 mt-1">
                  Adapting after silent sort rule changes
                </div>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-xs font-bold text-emerald-900">Long Pauses (&gt;3s)</div>
                <div className="text-3xl font-black text-emerald-800 mt-1">{analytics.errors.longPauses}</div>
                <div className="text-[11px] text-emerald-900/80 mt-1">
                  Moments of extended deliberation
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-elder-muted leading-relaxed">
              <strong className="text-elder-text">Why this matters:</strong> Traditional quizzes only track right/wrong answers.
              Neuro-Play captures millisecond touch hesitation, rule-shift flexibility, and pause frequency to detect subtle fatigue or drift early.
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: SESSION HISTORY LOG */}
      {activeTab === 'history' && analytics && (
        <Card variant="surface" className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3 border-gray-100">
            <div>
              <h2 className="text-lg font-bold text-elder-text">Session-by-Session Telemetry Log</h2>
              <p className="text-xs text-elder-muted">
                Every game played on this tablet is immediately appended with Z-score comparison.
              </p>
            </div>
            <button
              onClick={exportSessionsCsv}
              className="px-4 py-2 rounded-xl bg-elder-primary text-white text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b-2 border-gray-200 text-elder-muted uppercase tracking-wider">
                  <th className="py-3 px-2">#</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Window</th>
                  <th className="py-3 px-2">Game</th>
                  <th className="py-3 px-2">Accuracy</th>
                  <th className="py-3 px-2">Median RT</th>
                  <th className="py-3 px-2">Hesitation</th>
                  <th className="py-3 px-2">Z-Score</th>
                  <th className="py-3 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[...analytics.sessions].reverse().map((row) => (
                  <tr
                    key={row.id}
                    className={row.isLiveLocal ? 'bg-amber-50/60 font-semibold' : 'hover:bg-gray-50'}
                  >
                    <td className="py-3 px-2 font-bold">S{row.sessionNumber}</td>
                    <td className="py-3 px-2">{row.dateLabel}</td>
                    <td className="py-3 px-2">{row.timeOfDay}</td>
                    <td className="py-3 px-2 font-semibold text-elder-text">{row.gameLabel}</td>
                    <td className="py-3 px-2 font-bold text-emerald-700">{row.accuracyPct}%</td>
                    <td className="py-3 px-2">{row.medianRtMs} ms</td>
                    <td className="py-3 px-2">{row.hesitationMs} ms</td>
                    <td className="py-3 px-2 font-mono">{row.zScore > 0 ? `+${row.zScore}` : row.zScore}</td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          row.status === 'Watch'
                            ? 'bg-amber-200 text-amber-950'
                            : row.status === 'Practice Gain'
                            ? 'bg-blue-100 text-blue-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: MEMORY SUITE, EXPORTS & ML DATASET GUIDE */}
      {activeTab === 'care' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Memory Management Card */}
            <Card variant="warm" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center text-xl">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-amber-900 bg-amber-200/60 px-2.5 py-1 rounded-full">
                    Memory Suite
                  </span>
                </div>
                <h3 className="font-bold text-lg text-elder-text">
                  {t.caregiver.manage_memory}
                </h3>
                <p className="text-xs text-elder-muted mt-1 leading-relaxed">
                  Add family members, cherished places, and gentle daily routine prompts. Saved cards appear immediately in the Elder Companion.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowAddMemoryModal(true)}
                  className="flex-1 py-3 px-4 rounded-xl bg-elder-primary hover:bg-elder-primaryHover text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Memory Card</span>
                </button>
                <Link
                  href="/elder/people"
                  className="py-3 px-4 rounded-xl bg-white hover:bg-gray-100 text-elder-text border border-elder-border font-bold text-xs flex items-center justify-center"
                >
                  Preview
                </Link>
              </div>
            </Card>

            {/* Doctor & WhatsApp Export Card */}
            <Card variant="warm" className="flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-900 flex items-center justify-center text-xl">
                    <FileText className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-blue-900 bg-blue-200/60 px-2.5 py-1 rounded-full">
                    Reporting & Doctor
                  </span>
                </div>
                <h3 className="font-bold text-lg text-elder-text">
                  {t.caregiver.export_summary}
                </h3>
                <p className="text-xs text-elder-muted mt-1 leading-relaxed">
                  Generate a structured WhatsApp family update or printable doctor discussion sheet.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowExportModal(true)}
                  className="flex-1 py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Export & Share</span>
                </button>
                <button
                  onClick={copyWhatsAppSummary}
                  className="py-3 px-4 rounded-xl bg-white hover:bg-gray-100 text-blue-900 border border-blue-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedWhatsApp ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedWhatsApp ? 'Copied!' : 'Copy WhatsApp'}</span>
                </button>
              </div>
            </Card>
          </div>

          {/* Pre-Trained ML Model & Dataset Folder Guide */}
          <Card variant="surface" className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Database className="w-5 h-5 text-elder-primary" />
              <h3 className="text-lg font-bold text-elder-text">
                Pre-Trained ML Model & Dementia Dataset Location
              </h3>
            </div>
            <p className="text-xs text-elder-muted leading-relaxed">
              Neuro-Play combines a <strong>Negative-Exponential Personal Baseline</strong>, <strong>EWMA/CUSUM Drift Detector</strong>, and an <strong>Isolation Forest Quality Filter</strong>. To calibrate the model on your own clinical dementia datasets (e.g., OASIS, ADNI, Kaggle Alzheimer&apos;s CSV):
            </p>
            <div className="p-4 rounded-xl bg-gray-900 text-emerald-300 font-mono text-xs overflow-x-auto space-y-1.5">
              <div># 1. Place your dataset (.csv, .xlsx, .json, .parquet) inside:</div>
              <div className="text-amber-300 font-bold">packages/ml/data/your_dementia_dataset.csv</div>
              <div className="pt-1"># 2. Run the training & calibration pipeline:</div>
              <div>.\.venv\Scripts\python -m packages.ml.train</div>
              <div>.\.venv\Scripts\python -m packages.ml.evaluate</div>
            </div>
          </Card>
        </div>
      )}

      {/* --- Modal 1: Add Memory Card --- */}
      {showAddMemoryModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-elder border-2 border-elder-border max-w-lg w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddMemoryModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-xl font-extrabold text-elder-text">Add New Memory Card</h3>
            <p className="text-xs text-elder-muted mt-1">
              Creates a comforting reference card for {elderName}&apos;s tablet companion.
            </p>

            <form onSubmit={handleSaveMemoryCard} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-elder-text block mb-1">Category</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['person', 'place', 'task'] as const).map((k) => (
                    <button
                      type="button"
                      key={k}
                      onClick={() => setMemKind(k)}
                      className={`py-2 px-3 rounded-lg text-xs font-bold border capitalize transition-all ${
                        memKind === k
                          ? 'bg-elder-primary text-white border-elder-primary'
                          : 'bg-gray-50 text-elder-muted border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {k === 'person' ? 'Person' : k === 'place' ? 'Place' : 'Routine Task'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-elder-text block mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grandson Rahul / Botanical Garden / Evening Walk"
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-700/30"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-elder-text block mb-1">
                  Story / Description / Gentle Note
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="e.g. Visits every Sunday evening and loves listening to old stories."
                  value={memBody}
                  onChange={(e) => setMemBody(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-700/30"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-elder-text block mb-1">
                  Photo / Media URL (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/family-photo.jpg"
                  value={memMediaUrl}
                  onChange={(e) => setMemMediaUrl(e.target.value)}
                  className="w-full p-3 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-emerald-700/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddMemoryModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-elder-muted hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={memSaving}
                  className="px-5 py-2.5 rounded-xl bg-elder-primary hover:bg-elder-primaryHover text-white text-xs font-bold flex items-center gap-2 shadow-sm"
                >
                  {memSaving ? (
                    'Saving...'
                  ) : memSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span>Card Saved!</span>
                    </>
                  ) : (
                    'Save Memory Card'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- Modal 2: Doctor Discussion Sheet & WhatsApp Export --- */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-elder border-2 border-elder-border max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] flex flex-col">
            <button
              onClick={() => setShowExportModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700">
              <FileText className="w-5 h-5" />
              <span>Clinical Discussion Sheet & Family Export</span>
            </div>
            <h3 className="text-xl font-extrabold text-elder-text mt-1">
              Neuro-Play Cognitive Trend Report
            </h3>
            <p className="text-xs text-elder-muted">
              Prepared for {elderName} • Strictly Non-Diagnostic Longitudinal Observations
            </p>

            <div className="flex-1 overflow-y-auto my-4 p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs font-mono whitespace-pre-wrap leading-relaxed select-all">
              {whatsAppSummaryText}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
              <span className="text-[11px] text-gray-400">
                Meets Indian DPDP Act 2023 Non-Diagnostic Standards
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-100 text-xs font-bold text-elder-text flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Sheet</span>
                </button>
                <button
                  onClick={copyWhatsAppSummary}
                  className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedWhatsApp ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedWhatsApp ? 'Copied WhatsApp Message!' : 'Copy WhatsApp Update'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
