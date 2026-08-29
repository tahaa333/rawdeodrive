import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Refund & Return Policy | RAWdeoDRIVE™',
  description: 'RAWdeoDRIVE return policy and refund guidelines.',
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            REFUND & RETURN POLICY
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            RAWdeoDRIVE™ Satisfaction Guarantee
          </p>
        </div>

        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-8 sm:p-12 space-y-6 text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed font-light shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
          <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            1. 30-Day Ritual Guarantee
          </h2>
          <p>
            We stand unreservedly behind the quality, purity, and sensory experience of RAWdeoDRIVE™ formulations. If you are not completely satisfied with your formulation, contact our concierge at <a href="mailto:concierge@rawdeodrive.com" className="text-amber-800 dark:text-amber-300 underline font-medium">concierge@rawdeodrive.com</a> within 30 days of delivery.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            2. Refund Processing
          </h2>
          <p>
            Approved refunds are credited directly back to the original payment method (Stripe card or PayPal) within 3-5 business days. You will receive an automated confirmation email immediately upon refund initiation.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            3. Damaged or Defective Shipments
          </h2>
          <p>
            If your package arrives damaged during transit, please notify us immediately with photographic documentation. Our concierge will dispatch an expedited replacement package at zero cost to you.
          </p>
        </div>
      </div>
    </div>
  );
}
