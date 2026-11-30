'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, Smartphone, Tablet, ArrowRight, ShieldAlert } from 'lucide-react';
import { BigButton } from '@/components/design-system/BigButton';
import { Card } from '@/components/design-system/Card';
import { Disclaimer } from '@/components/design-system/Disclaimer';
import { useApp } from '@/context/AppContext';
import { loginCaregiver, pairElderDevice } from '@/lib/api';

export default function CaregiverLoginPage() {
  const router = useRouter();
  const { t, setCurrentUser } = useApp();

  const [activeTab, setActiveTab] = useState<'caregiver' | 'pair'>('caregiver');
  const [phoneOrEmail, setPhoneOrEmail] = useState('9876543210');
  const [pin, setPin] = useState('1234');
  const [familyCode, setFamilyCode] = useState('7890');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCaregiverLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const data = await loginCaregiver(phoneOrEmail, pin);
      setCurrentUser(data.user);
      router.push('/caregiver/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Incorrect credentials');
    } finally {
      setLoading(false);
    }
  };

  const handlePairDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const data = await pairElderDevice(familyCode);
      setCurrentUser(data.user);
      router.push('/elder');
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid family pairing code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-6 px-2">
      <div className="w-full max-w-xl mx-auto flex flex-col gap-6">
        {/* Tab switcher */}
        <div className="flex rounded-elder bg-elder-card p-1.5 border-2 border-elder-border">
          <button
            type="button"
            onClick={() => {
              setActiveTab('caregiver');
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'caregiver'
                ? 'bg-elder-primary text-white shadow-sm'
                : 'text-elder-muted hover:text-elder-text'
            }`}
          >
            <Smartphone className="w-5 h-5" />
            <span>{t.caregiver.login_title}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('pair');
              setErrorMsg(null);
            }}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'pair'
                ? 'bg-elder-primary text-white shadow-sm'
                : 'text-elder-muted hover:text-elder-text'
            }`}
          >
            <Tablet className="w-5 h-5" />
            <span>{t.caregiver.pair_btn}</span>
          </button>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border-2 border-red-300 text-red-800 text-sm font-semibold flex items-center gap-3">
            <ShieldAlert className="w-6 h-6 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {activeTab === 'caregiver' ? (
          <Card variant="surface">
            <form onSubmit={handleCaregiverLogin} className="flex flex-col gap-5">
              <div>
                <h1 className="text-xl font-bold text-elder-text">
                  {t.caregiver.login_title}
                </h1>
                <p className="text-xs text-elder-muted mt-1">
                  {t.caregiver.login_desc}
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-elder-text mb-1">
                  {t.caregiver.phone_email_label}
                </label>
                <input
                  type="text"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  required
                  placeholder="9876543210 or email@domain.com"
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-elder-border focus:border-elder-primary focus:ring-4 focus:ring-emerald-700/20 text-base font-semibold"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-elder-text mb-1">
                  {t.caregiver.pin_label}
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  required
                  placeholder="••••"
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-elder-border focus:border-elder-primary focus:ring-4 focus:ring-emerald-700/20 text-xl font-bold tracking-widest"
                />
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                Demo Caregiver credentials pre-filled: Phone: 9876543210, PIN: 1234
              </div>

              <BigButton
                variant="primary"
                type="submit"
                disabled={loading}
                icon={<ArrowRight className="w-6 h-6" />}
              >
                {loading ? 'Signing In...' : t.caregiver.sign_in_btn}
              </BigButton>
            </form>
          </Card>
        ) : (
          <Card variant="surface">
            <form onSubmit={handlePairDevice} className="flex flex-col gap-5">
              <div>
                <h1 className="text-xl font-bold text-elder-text">
                  {t.caregiver.pair_btn}
                </h1>
                <p className="text-xs text-elder-muted mt-1">
                  Enter the 4-digit family code generated by the caregiver to pair this tablet.
                </p>
              </div>

              <div>
                <label className="block text-sm font-bold text-elder-text mb-1">
                  {t.caregiver.pair_label}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={familyCode}
                  onChange={(e) => setFamilyCode(e.target.value)}
                  required
                  placeholder="7890"
                  className="w-full min-h-[56px] px-4 rounded-xl border-2 border-elder-border focus:border-elder-primary focus:ring-4 focus:ring-emerald-700/20 text-2xl font-bold tracking-widest text-center"
                />
              </div>

              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                Demo Elder Tablet Pairing Code: 7890 (Borun Gogoi)
              </div>

              <BigButton
                variant="secondary"
                type="submit"
                disabled={loading}
                icon={<Tablet className="w-6 h-6" />}
              >
                {loading ? 'Pairing...' : t.caregiver.pair_btn}
              </BigButton>
            </form>
          </Card>
        )}

        <Disclaimer />
      </div>
    </div>
  );
}
