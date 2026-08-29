'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Smartphone, Mail, CheckCircle2, AlertCircle, ArrowRight, RefreshCw } from 'lucide-react';

function VerifyContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const identifier = searchParams?.get('identifier') || '';
  const channel = (searchParams?.get('channel') as 'sms' | 'email') || 'sms';

  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(60);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode || otpCode.length < 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.');
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          code: otpCode,
          channel,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invalid verification code.');
      }

      setSuccessMessage('Identity verified successfully. Entering your private client portal...');
      setTimeout(() => {
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get('redirect') || '/account';
        window.location.href = redirect;
      }, 700);
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification failed.');
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setIsResending(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, channel }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to resend code.');
      }

      setSuccessMessage('A fresh verification code has been dispatched.');
      setCooldown(60);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to resend.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-8 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-800 dark:text-amber-400">
          {channel === 'sms' ? <Smartphone className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
        </div>
        <h1 className="font-serif-luxury text-2xl font-bold text-gold-gradient uppercase tracking-wider">
          Verify Your Identity
        </h1>
        <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
          We sent a 6-digit security code to{' '}
          <strong className="text-zinc-900 dark:text-white font-mono">{identifier || 'your device'}</strong>.
        </p>
      </div>

      {errorMessage && (
        <div className="p-3 bg-red-100 dark:bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2 text-xs text-red-900 dark:text-red-300">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/50 rounded flex items-center space-x-2 text-xs text-emerald-900 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        <div>
          <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2 font-medium text-center">
            Enter 6-Digit Code
          </label>
          <input
            type="text"
            maxLength={6}
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
            placeholder="123456"
            className="w-full bg-zinc-50 dark:bg-zinc-950 border-2 border-amber-500/40 rounded px-4 py-3.5 text-center text-2xl font-mono tracking-[0.5em] text-amber-900 dark:text-amber-300 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
          />
        </div>

        <button
          type="submit"
          disabled={isVerifying || otpCode.length < 6}
          className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {isVerifying ? (
            <span>VERIFYING CODE...</span>
          ) : (
            <>
              <span>CONFIRM & ACTIVATE</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800 text-center text-xs text-zinc-600 dark:text-zinc-400 space-y-2">
        <div>
          {cooldown > 0 ? (
            <span>Resend fresh code in <strong className="text-amber-800 dark:text-amber-400 font-mono">{cooldown}s</strong></span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              disabled={isResending}
              className="text-amber-800 dark:text-amber-400 font-semibold hover:underline"
            >
              {isResending ? 'Sending...' : 'Resend Code'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-32 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <div className="max-w-md w-full mx-auto px-4 sm:px-6">
        <Suspense fallback={<div className="text-center text-xs text-amber-800 dark:text-amber-400 font-mono">Loading security gate...</div>}>
          <VerifyContent />
        </Suspense>
      </div>
    </div>
  );
}
