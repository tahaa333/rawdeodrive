'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Lock, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrPhone, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.requiresVerification && data.identifier) {
          router.push(
            `/verify?identifier=${encodeURIComponent(data.identifier)}&channel=${data.channel || 'email'}`
          );
          return;
        }
        throw new Error(data.error || 'Invalid credentials.');
      }

      // Immediate redirect to authenticated destination
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/account';
      window.location.href = redirect;
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed.');
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-32 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <div className="max-w-md w-full mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-8 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
          {/* Brand Logo & Header */}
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
              Client Portal
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              Sign in to manage your formulations, active orders, and addresses.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-100 dark:bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2 text-xs text-red-900 dark:text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
                Email Address or Phone
              </label>
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="v.sterling@luxurymail.com"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 font-medium">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-amber-800 dark:text-amber-400 hover:underline font-medium"
                >
                  Forgot Password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>AUTHENTICATING...</span>
              ) : (
                <>
                  <span>SIGN IN</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800 space-y-1">
            <div>
              <span>New to RAWdeoDRIVE™? </span>
              <Link href="/register" className="text-amber-800 dark:text-amber-400 font-semibold hover:underline">
                Create an Account
              </Link>
            </div>
            <div className="text-[10px] text-zinc-500">
              <Link href="/privacy-policy" className="hover:text-black dark:hover:text-zinc-400 underline">Privacy Policy</Link>
              <span className="mx-2">·</span>
              <Link href="/terms" className="hover:text-black dark:hover:text-zinc-400 underline">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
