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

      // Check redirect param or default to /account
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/account';
      router.push(redirect);
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#050505] text-white pt-32 pb-28 min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4 sm:px-6">
        <div className="bg-[#0C0C0E] border border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-8 shadow-2xl">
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
            <p className="text-xs text-zinc-400 font-light">
              Sign in to manage your formulations, active orders, and addresses.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Email Address or Phone
              </label>
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                placeholder="v.sterling@luxurymail.com"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-amber-400 hover:underline"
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
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600 font-mono"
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

          {/* Quick Demo Hint */}
          <div className="p-3 bg-zinc-950 rounded border border-zinc-800 text-[11px] text-zinc-400 space-y-1">
            <span className="font-bold text-amber-400">Demo Customer Credentials:</span>
            <div>Email: <code className="text-zinc-300">v.sterling@luxurymail.com</code></div>
            <div>Password: <code className="text-zinc-300">Password123!</code></div>
          </div>

          <div className="text-center text-xs text-zinc-400 pt-2 border-t border-zinc-800">
            <span>New to RAWdeoDRIVE™? </span>
            <Link href="/register" className="text-amber-400 font-semibold hover:underline">
              Create an Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
