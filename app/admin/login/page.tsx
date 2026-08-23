'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, ArrowRight, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Access Denied: Invalid Administrative Credentials.');
      }

      router.push('/admin');
      router.refresh();
    } catch (err: any) {
      setErrorMessage(err.message || 'Access Denied.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#040405] text-white min-h-screen flex items-center justify-center p-4 selection:bg-amber-400 selection:text-black">
      <div className="max-w-md w-full mx-auto">
        <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-8 shadow-[0_0_50px_rgba(0,0,0,0.9)]">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <div className="relative w-14 h-14 mx-auto">
              <Image
                src="/assets/images/goldlogo.png"
                alt="RAWdeoDRIVE™"
                fill
                className="object-contain drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]"
              />
            </div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-[10px] uppercase tracking-[0.25em] font-bold">
              <Lock className="w-3 h-3 text-amber-400" />
              <span>Restricted Security Console</span>
            </div>
            <h1 className="font-serif-luxury text-2xl font-bold text-white tracking-wider">
              ADMIN CONTROL VAULT
            </h1>
            <p className="text-xs text-zinc-400 font-light">
              Authorized personnel only. All access attempts are recorded in administrative audit trails.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 bg-red-950/60 border border-red-500/50 rounded flex items-center space-x-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Admin Security Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@rawdeodrive.com"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Administrative Passphrase
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 placeholder:text-zinc-600 font-mono"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isLoading ? (
                <span>VERIFYING VAULT CLEARANCE...</span>
              ) : (
                <>
                  <span>UNLOCK CONSOLE</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Hint */}
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded text-[11px] text-zinc-400 space-y-1">
            <span className="font-bold text-amber-400">Admin Initial Seed Credentials:</span>
            <div>Email: <code className="text-zinc-300">admin@rawdeodrive.com</code></div>
            <div>Passphrase: <code className="text-zinc-300">RawDeoAdmin2026!</code></div>
          </div>

          <div className="text-center text-[10px] text-zinc-500 uppercase tracking-widest">
            256-Bit Encrypted Session · Strict Role-Based Enforcement
          </div>
        </div>
      </div>
    </div>
  );
}
