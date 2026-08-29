'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Smartphone, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    verifyChannel: 'sms' as 'sms' | 'email',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (form.password !== form.confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (form.password.length < 8) {
      setErrorMessage('Password must contain at least 8 characters.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          verifyChannel: form.verifyChannel,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Registration failed.');
      }

      // Redirect to OTP verification screen
      router.push(
        `/verify?identifier=${encodeURIComponent(data.identifier)}&channel=${data.channel}`
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration error.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <div className="max-w-md w-full mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-8 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
          <div className="text-center space-y-3">
            <div className="relative w-12 h-12 mx-auto">
              <Image
                src="/assets/images/goldlogo.png"
                alt="RAWdeoDRIVE™"
                fill
                className="object-contain"
              />
            </div>
            <h1 className="font-serif-luxury text-2xl font-bold text-gold-gradient uppercase tracking-wider">
              Create Client Profile
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              Enter the private circle of RAWdeoDRIVE™ Creative Health Culture.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-100 dark:bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2 text-xs text-red-900 dark:text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                Full Legal Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Victoria Sterling"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="v.sterling@luxurymail.com"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                Mobile Phone (US +1) *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (555) 019-2834"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
              />
            </div>

            {/* Verification Channel Selector (SMS Default, Email Alternative) */}
            <div className="pt-2">
              <span className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2 font-medium">
                Identity Verification Method *
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, verifyChannel: 'sms' })}
                  className={`p-3 rounded border text-left flex items-center space-x-2 transition-all ${
                    form.verifyChannel === 'sms'
                      ? 'bg-amber-100 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">SMS (Default)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, verifyChannel: 'email' })}
                  className={`p-3 rounded border text-left flex items-center space-x-2 transition-all ${
                    form.verifyChannel === 'email'
                      ? 'bg-amber-100 dark:bg-amber-950/40 border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  <Mail className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase">Email</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                  Password *
                </label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                  Confirm *
                </label>
                <input
                  type="password"
                  required
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="••••••••••••"
                  className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
                />
              </div>
            </div>

            <div className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded space-y-1">
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                By entering your mobile number, you agree to receive one-time SMS verification codes (OTP) from RAWdeoDRIVE™ for account authentication and security. Message frequency varies. Message &amp; data rates may apply. Reply <strong className="text-zinc-900 dark:text-zinc-300 font-mono">STOP</strong> to opt out, <strong className="text-zinc-900 dark:text-zinc-300 font-mono">HELP</strong> for assistance.
              </p>
              <p className="text-[10px] text-zinc-500">
                Mobile information is never shared with third parties for marketing. View our{' '}
                <Link href="/privacy-policy" target="_blank" className="text-amber-800 dark:text-amber-400 underline hover:text-amber-900 dark:hover:text-amber-300">Privacy Policy</Link>{' '}
                and{' '}
                <Link href="/terms" target="_blank" className="text-amber-800 dark:text-amber-400 underline hover:text-amber-900 dark:hover:text-amber-300">Terms &amp; Conditions</Link>.
              </p>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>INITIALIZING VERIFICATION...</span>
              ) : (
                <>
                  <span>CREATE PROFILE & VERIFY</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <span>Already have a client account? </span>
            <Link href="/login" className="text-amber-800 dark:text-amber-400 font-semibold hover:underline">
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
