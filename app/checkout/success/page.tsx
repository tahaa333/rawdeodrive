'use client';

import React, { useEffect, useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Package, Sparkles, Loader2 } from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';

function CheckoutSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawOrderNumber = searchParams?.get('orderNumber');
  const paymentIntentId = searchParams?.get('payment_intent') || searchParams?.get('payment_intent_id');
  const redirectStatus = searchParams?.get('redirect_status');

  const [verifying, setVerifying] = useState(true);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState<string | null>(rawOrderNumber || null);
  const hasVerified = useRef(false);
  const { clearCart } = useCart();

  useEffect(() => {
    // 1. If Stripe returned with failed redirect_status, immediately route to failed page
    if (redirectStatus === 'failed') {
      router.replace('/checkout/failed?reason=Payment+authorization+was+declined+by+your+issuing+bank.');
      return;
    }

    if (hasVerified.current) return;
    hasVerified.current = true;

    async function verifyAndFinalize() {
      try {
        // Read clientDraftData from sessionStorage fallback if available
        let clientDraftData: any = null;
        if (typeof window !== 'undefined' && paymentIntentId) {
          const stored = sessionStorage.getItem(`rdd_checkout_${paymentIntentId}`);
          if (stored) {
            try {
              clientDraftData = JSON.parse(stored);
            } catch {}
          }
        }

        const res = await fetch('/api/payments/verify-status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderNumber: rawOrderNumber,
            paymentIntentId,
            clientDraftData,
          }),
        });

        const data = await res.json();

        if (res.ok && data.success && data.verified) {
          // Payment is truly confirmed & paid!
          clearCart();
          if (data.orderNumber) {
            setConfirmedOrderNumber(data.orderNumber);
          }
          setVerifying(false);
        } else {
          // Payment failed or is unpaid - Route to failure page
          const errorMsg = data.error || 'Payment was not authorized. No order has been placed.';
          router.replace(`/checkout/failed?reason=${encodeURIComponent(errorMsg)}`);
        }
      } catch (err: any) {
        console.error('[Success verification error]:', err);
        if (rawOrderNumber && rawOrderNumber.startsWith('RDD-')) {
          setVerifying(false);
        } else {
          router.replace('/checkout/failed?reason=Payment+verification+timed+out.');
        }
      }
    }

    verifyAndFinalize();
  }, [rawOrderNumber, paymentIntentId, redirectStatus, router, clearCart]);

  if (verifying) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-full border-2 border-amber-500/30 border-t-amber-500 animate-spin mx-auto flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
        <h2 className="font-serif-luxury text-xl font-bold text-zinc-200">
          Verifying Payment Settlement...
        </h2>
        <p className="text-xs text-zinc-400 font-light">
          Securing encryption confirmation with financial gateway.
        </p>
      </div>
    );
  }

  const displayOrder = confirmedOrderNumber || 'RDD-CONFIRMED';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-8 animate-in zoom-in-95 duration-500">
      {/* Animated Glow Emblem */}
      <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-950/40 border-2 border-amber-500 dark:border-amber-400 flex items-center justify-center mx-auto text-amber-700 dark:text-amber-400 shadow-[0_0_40px_rgba(212,175,55,0.4)]">
        <CheckCircle className="w-10 h-10" />
      </div>

      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Payment Verified & Order Confirmed</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
          THANK YOU FOR YOUR PATRONAGE
        </h1>

        <p className="text-sm text-zinc-700 dark:text-zinc-300 max-w-lg mx-auto font-light leading-relaxed">
          Your luxury formulation order has been confirmed and placed with the RAWdeoDRIVE™ laboratory. A detailed confirmation receipt has been dispatched to your email.
        </p>
      </div>

      {/* Order Reference Box */}
      <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-6 max-w-md mx-auto space-y-3 shadow-[0_10px_35px_rgba(184,134,11,0.08)] dark:shadow-xl">
        <span className="text-xs uppercase tracking-widest text-zinc-500 block">
          Order Reference
        </span>
        <div className="font-mono text-xl font-bold text-amber-800 dark:text-amber-300 tracking-wider">
          {displayOrder}
        </div>
        <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
          Keep this reference number to track your shipment lifecycle from packaging to delivery.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
        <Link
          href={`/track-order?orderNumber=${displayOrder}`}
          className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-xl hover:brightness-110 transition-all flex items-center justify-center space-x-2"
        >
          <Package className="w-4 h-4" />
          <span>TRACK LIVE SHIPMENT</span>
        </Link>

        <Link
          href="/shop"
          className="w-full sm:w-auto px-8 py-4 bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 hover:text-black dark:hover:text-white text-xs tracking-[0.25em] uppercase rounded-sm transition-colors"
        >
          CONTINUE BROWSING
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-32 pb-28 min-h-screen flex items-center justify-center transition-colors duration-500">
      <Suspense fallback={<div className="text-center text-xs text-amber-700 dark:text-amber-400 font-mono">Loading confirmation vault...</div>}>
        <CheckoutSuccessContent />
      </Suspense>
    </div>
  );
}
