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
  Calendar,
  Share2,
  PlusCircle,
  RefreshCw,
  Sparkles,
  Info,
  Clock,
  Heart,
  ChevronRight,
  Printer,
  Copy,
  Check,
  X
} from 'lucide-react';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import {
  getAlerts,
  getUserDomains,
  getUserBaseline,
  recomputeBaseline,
  createMemoryItem,
  AlertItem,
  UserDomainsResponse,
  UserBaselineResponse
} from '@/lib/api';

export default function CaregiverDashboardPage() {
  const { t } = useApp();
  const elderId = 'elder-borun-gogoi-001';
  const elderName = 'Borun Gogoi';

  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [domains, setDomains] = useState<UserDomainsResponse | null>(null);
  const [baseline, setBaseline] = useState<UserBaselineResponse | null>(null);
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
      const [alertsData, domainsData, baselineData] = await Promise.all([
        getAlerts(elderId),
        getUserDomains(elderId),
        getUserBaseline(elderId)
      ]);
      setAlerts(alertsData || []);
      setDomains(domainsData);
      setBaseline(baselineData);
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
        approved_by: 'caregiver-ananya-gogoi-001'
      });
      setMemSuccess(true);
      setTimeout(() => {
        setMemSuccess(false);
        setShowAddMemoryModal(false);
        setMemTitle('');
        setMemBody('');
        setMemMediaUrl('');
      }, 1200);
    } catch (err) {
      console.error('Failed to create memory card:', err);
    } finally {
      setMemSaving(false);
    }
  }

  const whatsAppSummaryText = `🌿 *Neuro-Play Longitudinal Care Update: ${elderName}*
Date: ${new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}
Location: Jorhat, Assam

📊 *Engagement Summary:*
• Sessions Completed: 14 daily sessions (100% adherence)
• Episodic Memory: 84% (Stable familiar card recall)
• Focus & Speed: 91% (Go/No-Go target discrimination)
• Working Memory Span: 82% (Audio-visual tones)
• Rule Flexibility: 80% (Category sorting)

🩺 *Longitudinal Trends:*
• Personal Learning Baseline: Initial speedup curve observed (practice effect).
• Observation: ${alerts.length > 0 ? alerts[0].explanation : 'All measures within personalized baseline bounds.'}

_Note: Neuro-Play provides cognitive exercises and personal longitudinal trend metrics. It does NOT provide a medical diagnosis._`;

  function copyWhatsAppSummary() {
    navigator.clipboard.writeText(whatsAppSummaryText);
    setCopiedWhatsApp(true);
    setTimeout(() => setCopiedWhatsApp(false), 2500);
  }

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-5xl mx-auto w-full py-4">
      {/* Header Banner */}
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
            Monitoring profile for <strong className="text-elder-primary">{elderName}</strong> (74, Assam Region)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRecompute}
            disabled={recomputing}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-elder-primary border border-emerald-300 font-bold text-xs shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${recomputing ? 'animate-spin' : ''}`} />
            <span>{recomputing ? 'Analyzing...' : 'Recompute Baseline'}</span>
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Total Sessions</div>
          <div className="text-2xl font-black text-elder-text mt-1">
            {domains?.total_sessions || baseline?.observed_points?.length || 14}
          </div>
          <div className="text-xs text-emerald-700 font-bold mt-1">100% daily adherence</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Practice Gain</div>
          <div className="text-2xl font-black text-emerald-700 mt-1">-142 ms</div>
          <div className="text-xs text-elder-muted font-medium mt-1">Expected familiarity curve</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Memory Cards</div>
          <div className="text-2xl font-black text-amber-700 mt-1">5 Active</div>
          <div className="text-xs text-elder-muted font-medium mt-1">People & Place stories</div>
        </div>

        <div className="p-4 rounded-elder bg-white border-2 border-elder-border">
          <div className="text-xs text-elder-muted font-semibold">Clinical Status</div>
          <div className="text-2xl font-black text-elder-text mt-1">
            {alerts.length > 0 ? 'Observation' : 'Stable'}
          </div>
          <div className="text-xs text-amber-700 font-bold mt-1">
            {alerts.length > 0 ? 'Worth reviewing' : 'Within baseline'}
          </div>
        </div>
      </div>

      {/* Section 1: Interactive Personal Baseline Learning Curve */}
      <Card variant="surface" className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b pb-3 border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-elder-primary" />
              <h2 className="text-lg md:text-xl font-bold text-elder-text">
                Personal Baseline & Practice-Effect Separation
              </h2>
            </div>
            <p className="text-xs text-elder-muted mt-0.5">
              Negative-exponential curve: <em>y(t) = A - B · e<sup>-rt</sup></em>. Isolates repeated game learning from cognitive drift.
            </p>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-elder-muted bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-200">
              <input
                type="checkbox"
                checked={showPracticeOverlay}
                onChange={(e) => setShowPracticeOverlay(e.target.checked)}
                className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
              />
              <span>Practice effect overlay</span>
            </label>
          </div>
        </div>

        {/* SVG Chart Rendering */}
        <div className="relative w-full overflow-hidden bg-emerald-950/5 rounded-2xl p-4 border border-emerald-900/10">
          <svg viewBox="0 0 700 240" className="w-full h-56 select-none">
            <defs>
              <linearGradient id="bandGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[60, 110, 160, 210].map((y, idx) => (
              <line key={idx} x1="50" y1={y} x2="680" y2={y} stroke="#E5E7EB" strokeDasharray="3 3" />
            ))}

            {/* Y axis labels (Reaction Time in ms) */}
            <text x="40" y="65" textAnchor="end" className="text-[10px] fill-gray-400 font-mono">750ms</text>
            <text x="40" y="115" textAnchor="end" className="text-[10px] fill-gray-400 font-mono">650ms</text>
            <text x="40" y="165" textAnchor="end" className="text-[10px] fill-gray-400 font-mono">550ms</text>
            <text x="40" y="215" textAnchor="end" className="text-[10px] fill-gray-400 font-mono">450ms</text>

            {/* X axis labels */}
            {(() => {
              const count = baseline?.expected_band?.length || 14;
              const xStep = count > 1 ? 590 / (count - 1) : 45;
              return Array.from({ length: count }).map((_, idx) => {
                const x = 70 + idx * xStep;
                return (
                  <text key={idx} x={x} y="235" textAnchor="middle" className="text-[10px] fill-gray-500 font-bold">
                    S{idx + 1}
                  </text>
                );
              });
            })()}

            {/* Confidence Band (Shaded) */}
            {baseline?.expected_band && (() => {
              const count = baseline.expected_band.length;
              const xStep = count > 1 ? 590 / (count - 1) : 45;
              return (
                <polygon
                  points={
                    baseline.expected_band
                      .map((pt, i) => `${70 + i * xStep},${240 - ((pt.upper - 400) / 400) * 200}`)
                      .join(' ') +
                    ' ' +
                    [...baseline.expected_band]
                      .reverse()
                      .map((pt, i) => `${70 + (count - 1 - i) * xStep},${240 - ((pt.lower - 400) / 400) * 200}`)
                      .join(' ')
                  }
                  fill="url(#bandGrad)"
                />
              );
            })()}

            {/* Expected Trajectory Line */}
            {baseline?.expected_band && (() => {
              const count = baseline.expected_band.length;
              const xStep = count > 1 ? 590 / (count - 1) : 45;
              return (
                <polyline
                  fill="none"
                  stroke="#1B4D3E"
                  strokeWidth="3"
                  strokeDasharray="4 4"
                  points={baseline.expected_band
                    .map((pt, i) => `${70 + i * xStep},${240 - ((pt.expected - 400) / 400) * 200}`)
                    .join(' ')}
                />
              );
            })()}

            {/* Observed Session Points */}
            {baseline?.observed_points?.map((pt, i) => {
              const count = baseline.observed_points.length;
              const xStep = count > 1 ? 590 / (count - 1) : 45;
              const x = 70 + i * xStep;
              const y = 240 - ((pt.observed - 400) / 400) * 200;
              const isHovered = selectedHoverPoint?.session === pt.session;
              return (
                <g key={i}>
                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered ? 7 : 5}
                    className="cursor-pointer transition-all fill-emerald-600 stroke-white stroke-2 hover:fill-amber-600"
                    onMouseEnter={() => setSelectedHoverPoint({ ...pt, x, y })}
                    onClick={() => setSelectedHoverPoint({ ...pt, x, y })}
                  />
                </g>
              );
            })}

            {/* Practice Effect Annotation Box */}
            {showPracticeOverlay && (
              <g>
                <rect x="65" y="20" width="145" height="30" rx="6" fill="#F1F5E9" stroke="#1B4D3E" strokeWidth="1" />
                <text x="75" y="38" className="text-[10px] fill-emerald-900 font-bold">
                  🌱 Practice Gain Phase (S1-S4)
                </text>
              </g>
            )}
          </svg>

          {/* Interactive Tooltip Callout */}
          {selectedHoverPoint && (
            <div className="absolute top-4 right-4 bg-white/95 backdrop-blur border-2 border-emerald-700/30 rounded-xl p-3 shadow-lg text-xs pointer-events-none">
              <div className="font-bold text-elder-text">Session {selectedHoverPoint.session}</div>
              <div className="text-emerald-700 font-semibold mt-0.5">
                Observed: {selectedHoverPoint.observed} ms
              </div>
              <div className="text-gray-500 text-[11px]">
                Expected: {baseline?.expected_band?.[selectedHoverPoint.session - 1]?.expected} ms
              </div>
            </div>
          )}
        </div>

        {/* Chart Legend */}
        <div className="flex flex-wrap items-center justify-between text-xs text-elder-muted px-2">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
              <span>Observed Session</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-[#1B4D3E] inline-block" />
              <span>Expected Personal Baseline</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-200/50 inline-block border border-emerald-400" />
              <span>Confidence Band (±1.96σ)</span>
            </div>
          </div>
          <span className="text-[11px] text-gray-400">Unit: Milliseconds (Lower is faster)</span>
        </div>
      </Card>

      {/* Section 2: Cognitive Domain Score Radar */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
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

      {/* Section 3: Active Observations & Alerts */}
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
                  Notice for family review
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Section 4: Caregiver Action Hub (Stage 4 & Stage 5 Features) */}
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
              Add familiar family photos, comforting Assamese/Mizo story cards, and gentle daily routine audio prompts for {elderName}.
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
              Generate a weekly WhatsApp update for family members or export a medical review discussion sheet for your next clinic visit.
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
                      className={`py-2 px-3 rounded-lg text-xs font-bold border capitalize transition-all ${memKind === k
                          ? 'bg-elder-primary text-white border-elder-primary'
                          : 'bg-gray-50 text-elder-muted border-gray-200 hover:bg-gray-100'
                        }`}
                    >
                      {k === 'person' ? '👤 Person' : k === 'place' ? '🏡 Place' : '📅 Routine Task'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-elder-text block mb-1">Title / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Grandson Rahul / Kaziranga Park / Morning Tea"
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
                  placeholder="e.g. Rahul plays football and visits every Sunday evening from Guwahati."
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
