'use client';

import React, { useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, Package, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useCart } from '@/lib/cart/CartContext';

function CheckoutSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams?.get('orderNumber') || 'RDD-2026-CONFIRMED';
  const paymentIntentId = searchParams?.get('payment_intent') || searchParams?.get('payment_intent_id');
  const hasConfirmed = useRef(false);
  const { clearCart } = useCart();

  useEffect(() => {
    // Always clear local shopping cart
    clearCart();

    // Subtle luxury golden shimmer burst from screen corners
    try {
      const end = Date.now() + 1800;
      const interval: any = setInterval(() => {
        if (Date.now() > end) {
          return clearInterval(interval);
        }
        confetti({
          startVelocity: 30,
          spread: 360,
          ticks: 60,
          origin: { x: 0.1, y: 0.85 },
          colors: ['#D4AF37', '#F3E5AB', '#9A7B2C', '#FFFFFF'],
          zIndex: 1,
          disableForReducedMotion: true,
        });
        confetti({
          startVelocity: 30,
          spread: 360,
          ticks: 60,
          origin: { x: 0.9, y: 0.85 },
          colors: ['#D4AF37', '#F3E5AB', '#9A7B2C', '#FFFFFF'],
          zIndex: 1,
          disableForReducedMotion: true,
        });
      }, 350);
    } catch {}

    // Auto-confirm order with backend upon direct Link or Card redirect
    if (!hasConfirmed.current && orderNumber && orderNumber !== 'RDD-2026-CONFIRMED') {
      hasConfirmed.current = true;
      fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          provider: 'STRIPE',
          providerPaymentId: paymentIntentId || `pi_redirect_${Date.now()}`,
        }),
      }).catch((err) => console.warn('[Payment confirm error in success page]:', err));
    }
  }, [orderNumber, paymentIntentId, clearCart]);

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-8">
      {/* Animated Glow Emblem */}
      <div className="w-20 h-20 rounded-full bg-amber-950/40 border-2 border-amber-400 flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_40px_rgba(212,175,55,0.4)] animate-in zoom-in-50 duration-500">
        <CheckCircle className="w-10 h-10" />
      </div>

      <div className="space-y-3">
        <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-400 font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Order Confirmed</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
          THANK YOU FOR YOUR PATRONAGE
        </h1>

        <p className="text-sm text-zinc-300 max-w-lg mx-auto font-light leading-relaxed">
          Your formulation order has been received by the RAWdeoDRIVE™ laboratory. A detailed confirmation receipt has been dispatched to your email.
        </p>
      </div>

      {/* Order Reference Box */}
      <div className="bg-[#0C0C0E] border border-amber-500/30 rounded-lg p-6 max-w-md mx-auto space-y-3 shadow-xl">
        <span className="text-xs uppercase tracking-widest text-zinc-500 block">
          Order Reference
        </span>
        <div className="font-mono text-xl font-bold text-amber-300 tracking-wider">
          {orderNumber}
        </div>
        <p className="text-[11px] text-zinc-400">
          Keep this number to track your shipment lifecycle from packaging to delivery.
        </p>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4 pt-4">
        <Link
          href={`/track-order?orderNumber=${orderNumber}`}
          className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-xl hover:brightness-110 transition-all flex items-center justify-center space-x-2"
        >
          <Package className="w-4 h-4" />
          <span>TRACK LIVE SHIPMENT</span>
        </Link>

        <Link
          href="/shop"
          className="w-full sm:w-auto px-8 py-4 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs tracking-[0.25em] uppercase rounded-sm transition-colors"
        >
          CONTINUE BROWSING
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="bg-[#050505] text-white pt-32 pb-28 min-h-screen flex items-center justify-center">
      <Suspense fallback={<div className="text-center text-xs text-amber-400 font-mono">Loading confirmation vault...</div>}>
        <CheckoutSuccessContent />
      </Suspense>
    </div>
  );
}
