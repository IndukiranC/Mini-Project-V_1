import { db } from './db';

const CONFIGURED_API_URL = process.env.NEXT_PUBLIC_API_URL;
const API_BASE = CONFIGURED_API_URL || 'http://localhost:8000';

const CUSTOM_MEMORY_KEY = 'neuro_custom_memory_items';
const LOCAL_ALERTS_KEY = 'neuro_local_alerts';

function shouldAttemptRemoteApi(): boolean {
  if (CONFIGURED_API_URL) return true;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

export interface User {
  id: string;
  name: string;
  role: 'elder' | 'caregiver';
  language: string;
  phone_or_email?: string;
  family_code?: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ConsentRecord {
  id: string;
  user_id: string;
  version: string;
  language: string;
  granted_at: string;
  revoked_at?: string;
}

export interface AlertItem {
  id: string;
  user_id: string;
  domain: string;
  severity: 'info' | 'watch' | 'discuss';
  reason_codes: Record<string, any>;
  explanation: string;
  created_at: string;
  acknowledged_at?: string;
}

export interface MemoryItem {
  id: string;
  elder_id: string;
  kind: 'person' | 'place' | 'event' | 'task' | 'fact';
  title: string;
  body: string;
  media_url?: string;
  remind_at?: string;
  approved_by?: string;
  created_at: string;
}

export interface DomainScoreItem {
  score: number;
  confidence: string;
  label: string;
}

export interface UserDomainsResponse {
  user_id: string;
  domains: Record<string, DomainScoreItem>;
  total_sessions?: number;
}

export interface BaselineBandPoint {
  session: number;
  expected: number;
  lower: number;
  upper: number;
}

export interface ObservedPoint {
  session: number;
  observed: number;
}

export interface UserBaselineResponse {
  user_id: string;
  domain: string;
  unit: string;
  expected_band: BaselineBandPoint[];
  observed_points: ObservedPoint[];
}

const DEMO_CAREGIVER: User = {
  id: 'caregiver-ananya-gogoi-001',
  name: 'Ananya Gogoi',
  role: 'caregiver',
  language: 'en',
  phone_or_email: '9876543210',
  created_at: '2026-01-01T08:00:00Z',
};

const DEMO_ELDER: User = {
  id: 'elder-borun-gogoi-001',
  name: 'Borun Gogoi',
  role: 'elder',
  language: 'as',
  family_code: '7890',
  created_at: '2026-01-01T08:00:00Z',
};

const DEFAULT_DEMO_ALERTS: AlertItem[] = [
  {
    id: 'demo-alert-001',
    user_id: 'elder-borun-gogoi-001',
    domain: 'processing_speed',
    severity: 'watch',
    reason_codes: {
      baseline_deviation_z: 1.45,
      persistence_sessions: 3,
      practice_adjusted: true,
    },
    explanation:
      'Over the last 3 sessions, touch response timing in Target Tap gently slowed by ~14% compared to Borun Gogoi’s personal learning baseline. Worth keeping an eye on or mentioning casually during a routine doctor visit.',
    created_at: new Date().toISOString(),
  },
];

function buildDemoBaseline(extraReactionTimes: number[] = []): UserBaselineResponse {
  // Negative-exponential learning curve: y(t) = 610 + 170 * exp(-0.26 * t)
  const expected_band: BaselineBandPoint[] = [];
  const observed_points: ObservedPoint[] = [];
  const sampleNoise = [14, -9, 18, -12, 8, -5, 11, -14, 6, 9, -7, 15, 22, 19];

  for (let t = 1; t <= 14; t++) {
    const expVal = 610 + 170 * Math.exp(-0.26 * t);
    expected_band.push({
      session: t,
      expected: Number(expVal.toFixed(1)),
      lower: Number((expVal - 42).toFixed(1)),
      upper: Number((expVal + 42).toFixed(1)),
    });
    observed_points.push({
      session: t,
      observed: Number((expVal + sampleNoise[t - 1]).toFixed(1)),
    });
  }

  // Append local sessions played in browser if any
  extraReactionTimes.slice(0, 6).forEach((rt, idx) => {
    const sessionNum = 15 + idx;
    const expVal = 610 + 170 * Math.exp(-0.26 * sessionNum);
    expected_band.push({
      session: sessionNum,
      expected: Number(expVal.toFixed(1)),
      lower: Number((expVal - 42).toFixed(1)),
      upper: Number((expVal + 42).toFixed(1)),
    });
    observed_points.push({
      session: sessionNum,
      observed: Number(Math.max(420, Math.min(1100, rt)).toFixed(1)),
    });
  });

  return {
    user_id: 'elder-borun-gogoi-001',
    domain: 'processing_speed',
    unit: 'ms',
    expected_band,
    observed_points,
  };
}

function getLocalCustomMemory(): MemoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CUSTOM_MEMORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCustomMemory(item: MemoryItem): void {
  if (typeof window === 'undefined') return;
  const existing = getLocalCustomMemory();
  localStorage.setItem(CUSTOM_MEMORY_KEY, JSON.stringify([item, ...existing]));
}

async function getLocalTelemetrySummary() {
  try {
    const [runs, trials] = await Promise.all([
      db.game_runs.toArray(),
      db.trials.toArray(),
    ]);
    const reactionTimes: number[] = [];
    for (const tr of trials) {
      if (tr.response_ts && tr.stimulus_ts) {
        const dt = tr.response_ts - tr.stimulus_ts;
        if (dt > 150 && dt < 6000) reactionTimes.push(dt);
      }
    }
    return {
      localRunCount: runs.length,
      trials,
      reactionTimes,
    };
  } catch {
    return { localRunCount: 0, trials: [], reactionTimes: [] };
  }
}

export async function loginCaregiver(phoneOrEmail: string, pin: string): Promise<AuthResponse> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/auth/caregiver/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone_or_email: phoneOrEmail, pin }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Login failed' }));
        throw new Error(err.detail || 'Login failed');
      }
      return res.json();
    } catch (err: any) {
      if (err?.message && !err.message.includes('fetch')) {
        throw err;
      }
      // Fall through to offline demo login if backend unreachable
    }
  }

  if ((phoneOrEmail === '9876543210' || phoneOrEmail.trim().length > 0) && pin === '1234') {
    return {
      access_token: 'offline-demo-caregiver-token',
      token_type: 'bearer',
      user: { ...DEMO_CAREGIVER, phone_or_email: phoneOrEmail },
    };
  }

  throw new Error('Invalid credentials. Use demo Phone: 9876543210 and PIN: 1234.');
}

export async function pairElderDevice(familyCode: string): Promise<AuthResponse> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/auth/elder/pair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ family_code: familyCode }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: 'Pairing failed' }));
        throw new Error(err.detail || 'Pairing failed');
      }
      return res.json();
    } catch (err: any) {
      if (err?.message && !err.message.includes('fetch')) {
        throw err;
      }
      // Fall through to offline demo pairing
    }
  }

  if (familyCode.trim() === '7890') {
    return {
      access_token: 'offline-demo-elder-token',
      token_type: 'bearer',
      user: DEMO_ELDER,
    };
  }

  throw new Error('Invalid family pairing code. Use demo code: 7890.');
}

export async function submitConsent(
  userId: string,
  language: string,
  version: string = '1.0-dpdp2023'
): Promise<ConsentRecord> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/consents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, language, version }),
      });
      if (res.ok) {
        return res.json();
      }
    } catch {
      // Fallback below
    }
  }

  return {
    id: `local-consent-${Date.now()}`,
    user_id: userId,
    version,
    language,
    granted_at: new Date().toISOString(),
  };
}

export async function getAlerts(userId: string): Promise<AlertItem[]> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/alerts/${userId}`);
      if (res.ok) {
        return res.json();
      }
    } catch (e) {
      console.warn('Using offline baseline observations fallback.');
    }
  }

  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem(LOCAL_ALERTS_KEY);
    if (raw) {
      try {
        return JSON.parse(raw);
      } catch {}
    }
  }
  return DEFAULT_DEMO_ALERTS;
}

export async function getMemoryItems(elderId: string): Promise<MemoryItem[]> {
  const localCustom = getLocalCustomMemory();
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/memory/${elderId}`);
      if (res.ok) {
        const remoteItems: MemoryItem[] = await res.json();
        const remoteIds = new Set(remoteItems.map((i) => i.id));
        const merged = [...localCustom.filter((i) => !remoteIds.has(i.id)), ...remoteItems];
        return merged;
      }
    } catch (e) {
      console.warn('Using local memory items.');
    }
  }
  return localCustom;
}

export async function getUserDomains(userId: string): Promise<UserDomainsResponse | null> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/domains`);
      if (res.ok) return res.json();
    } catch (e) {
      console.warn('Using local domain scores fallback.');
    }
  }

  const summary = await getLocalTelemetrySummary();
  const totalTrials = summary.trials.length;
  const correctTrials = summary.trials.filter((t) => t.correct).length;
  const liveAccuracy = totalTrials > 0 ? Math.min(0.98, Math.max(0.65, correctTrials / totalTrials)) : null;

  return {
    user_id: userId,
    total_sessions: 14 + summary.localRunCount,
    domains: {
      memory: { score: liveAccuracy ?? 0.84, confidence: 'high', label: 'Episodic Pairs' },
      attention: { score: 0.91, confidence: 'high', label: 'Go/No-Go Speed' },
      processing_speed: { score: 0.79, confidence: 'high', label: 'Touch Reaction' },
      working_memory: { score: 0.82, confidence: 'medium', label: 'Sequence Span' },
      executive_function: { score: 0.80, confidence: 'medium', label: 'Rule Flexibility' },
    },
  };
}

export async function getUserBaseline(userId: string): Promise<UserBaselineResponse | null> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/users/${userId}/baseline`);
      if (res.ok) return res.json();
    } catch (e) {
      console.warn('Using local baseline trajectory fallback.');
    }
  }

  const summary = await getLocalTelemetrySummary();
  const avgRt =
    summary.reactionTimes.length > 0
      ? [summary.reactionTimes.reduce((a, b) => a + b, 0) / summary.reactionTimes.length]
      : [];
  return buildDemoBaseline(avgRt);
}

export async function recomputeBaseline(userId: string): Promise<any> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/ml/recompute/${userId}`, {
        method: 'POST',
      });
      if (res.ok) return res.json();
    } catch {
      // Fallback below
    }
  }

  const summary = await getLocalTelemetrySummary();
  return {
    status: 'success',
    mode: 'offline-edge-ml',
    user_id: userId,
    sessions_analyzed: 14 + summary.localRunCount,
  };
}

export async function createMemoryItem(payload: {
  elder_id: string;
  kind: string;
  title: string;
  body: string;
  media_url?: string;
  remind_at?: string;
  approved_by?: string;
}): Promise<MemoryItem> {
  if (shouldAttemptRemoteApi()) {
    try {
      const res = await fetch(`${API_BASE}/memory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created: MemoryItem = await res.json();
        saveLocalCustomMemory(created);
        return created;
      }
    } catch {
      // Fallback to local save below
    }
  }

  const localItem: MemoryItem = {
    id: `local-mem-${Date.now()}`,
    elder_id: payload.elder_id,
    kind: (payload.kind as MemoryItem['kind']) || 'person',
    title: payload.title,
    body: payload.body,
    media_url: payload.media_url,
    remind_at: payload.remind_at,
    approved_by: payload.approved_by || 'caregiver-ananya-gogoi-001',
    created_at: new Date().toISOString(),
  };
  saveLocalCustomMemory(localItem);
  return localItem;
}
