import React from 'react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions | RAWdeoDRIVE™',
  description: 'Terms and conditions governing the purchase of RAWdeoDRIVE products and site access.',
};

export default function TermsPage() {
  return (
    <div className="bg-[#050505] text-white pt-28 pb-28 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            TERMS & CONDITIONS
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            Last Updated: August 2026 · RAWdeoDRIVE™ LLC
          </p>
        </div>

        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-8 sm:p-12 space-y-6 text-zinc-300 text-xs sm:text-sm leading-relaxed font-light">
          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing rawdeodrive.com and purchasing our botanical Cophee beverages or skincare formulations, you agree to be bound by these Terms & Conditions, all applicable laws and regulations in the United States.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            2. Product Nature & FDA Notice
          </h2>
          <p>
            RAWdeoDRIVE™ formulations (including S3X COPHEE and PRIMUS COPHEE) are caffeine-free instant botanical beverage blends. Statements on this site have not been evaluated by the FDA and are not intended to diagnose, treat, cure, or prevent any illness or disease.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            3. Pricing & Currency
          </h2>
          <p>
            All prices are listed in United States Dollars (USD $). We reserve the right to modify prices, discounts, and formulation availability at any time without prior notice.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            4. Permitted Shipping Territory
          </h2>
          <p>
            At launch, orders are exclusively dispatched within the United States. Orders submitted to international addresses will be declined or refunded automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
