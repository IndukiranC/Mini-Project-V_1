const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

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

export async function loginCaregiver(phoneOrEmail: string, pin: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/caregiver/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone_or_email: phoneOrEmail, pin })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Login failed' }));
    throw new Error(err.detail || 'Login failed');
  }
  return res.json();
}

export async function pairElderDevice(familyCode: string): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE}/auth/elder/pair`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ family_code: familyCode })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Pairing failed' }));
    throw new Error(err.detail || 'Pairing failed');
  }
  return res.json();
}

export async function submitConsent(userId: string, language: string, version: string = '1.0-dpdp2023'): Promise<ConsentRecord> {
  const res = await fetch(`${API_BASE}/consents`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, language, version })
  });
  if (!res.ok) {
    throw new Error('Failed to record consent');
  }
  return res.json();
}

export async function getAlerts(userId: string): Promise<AlertItem[]> {
  try {
    const res = await fetch(`${API_BASE}/alerts/${userId}`);
    if (!res.ok) return [];
    return res.json();
  } catch (e) {
    console.warn('Network error fetching alerts:', e);
    return [];
  }
}

export async function getMemoryItems(elderId: string): Promise<MemoryItem[]> {
  try {
    const res = await fetch(`${API_BASE}/memory/${elderId}`);
    if (!res.ok) return [];
    return res.json();
  } catch (e) {
    console.warn('Network error fetching memory items:', e);
    return [];
  }
}
