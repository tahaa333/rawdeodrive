'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Key, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setMessage('A secure password reset link and verification code have been dispatched to your email/device.');
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-32 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <div className="max-w-md w-full mx-auto px-4 sm:px-6">
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-8 sm:p-10 space-y-6 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl">
          <div className="text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-500/40 flex items-center justify-center mx-auto text-amber-800 dark:text-amber-400">
              <Key className="w-6 h-6" />
            </div>
            <h1 className="font-serif-luxury text-2xl font-bold text-gold-gradient uppercase tracking-wider">
              Password Recovery
            </h1>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              Enter your registered email address or mobile phone to reset your credentials.
            </p>
          </div>

          {message && (
            <div className="p-4 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-3 text-xs text-emerald-900 dark:text-emerald-300">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>{message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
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

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>DISPATCHING RESET CODE...</span>
              ) : (
                <>
                  <span>SEND RECOVERY CODE</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center text-xs text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <Link href="/login" className="text-amber-800 dark:text-amber-400 hover:underline font-medium">
              ← Return to Client Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
