'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, RefreshCw, ShieldAlert, Headphones } from 'lucide-react';

function CheckoutFailedContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawReason = searchParams?.get('reason') || searchParams?.get('error') || '';
  const reason = rawReason
    ? decodeURIComponent(rawReason)
    : 'Your issuing bank was unable to authorize the charge. Please verify your payment details or try a different card/method.';

  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          router.push('/checkout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [router]);

  return (
    <div className="max-w-xl mx-auto px-4 sm:px-6 text-center space-y-8 animate-in zoom-in-95 duration-500">
      {/* Warning Icon Badge */}
      <div className="relative w-20 h-20 rounded-full bg-red-950/40 border-2 border-red-500/80 flex items-center justify-center mx-auto text-red-400 shadow-[0_0_40px_rgba(239,68,68,0.35)]">
        <div className="absolute inset-0 rounded-full border border-red-500/30 animate-ping" />
        <AlertCircle className="w-10 h-10 text-red-400" />
      </div>

      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-red-400 font-semibold">
          <ShieldAlert className="w-4 h-4" />
          <span>Payment Authorization Incomplete</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif-luxury font-black text-red-100 tracking-tight">
          PAYMENT DECLINED
        </h1>

        <p className="text-sm text-zinc-400 max-w-md mx-auto font-light leading-relaxed">
          Your financial institution could not authorize this transaction. No funds were debited, and <strong className="text-zinc-200">no order has been placed</strong>.
        </p>
      </div>

      {/* Decline Reason Card */}
      <div className="bg-zinc-950/80 border border-red-500/30 rounded-lg p-5 max-w-md mx-auto space-y-2 text-left shadow-lg">
        <span className="text-[10px] uppercase tracking-widest text-zinc-500 block font-mono">
          Decline Reason
        </span>
        <p className="text-xs text-red-300 font-mono leading-relaxed break-words">
          {reason}
        </p>
      </div>

      {/* Auto-Redirect Notice */}
      <div className="bg-amber-950/30 border border-amber-500/30 rounded-md py-3 px-4 max-w-md mx-auto flex items-center justify-center space-x-2 text-xs text-amber-300 font-medium">
        <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
        <span>Redirecting you back to checkout in <strong className="font-mono text-sm text-amber-200">{countdown}s</strong>...</span>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4 pt-2">
        <button
          onClick={() => router.push('/checkout')}
          className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-xl hover:brightness-110 transition-all flex items-center justify-center space-x-2 active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>RETURN TO CHECKOUT NOW ({countdown}s)</span>
        </button>

        <Link
          href="/contact"
          className="w-full sm:w-auto px-6 py-4 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs tracking-[0.2em] uppercase rounded-sm transition-colors flex items-center justify-center space-x-2"
        >
          <Headphones className="w-4 h-4" />
          <span>CONCIERGE HELP</span>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutFailedPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#0A0707] text-white pt-32 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <Suspense fallback={<div className="text-center text-xs text-red-400 font-mono">Loading payment status...</div>}>
        <CheckoutFailedContent />
      </Suspense>
    </div>
  );
}
