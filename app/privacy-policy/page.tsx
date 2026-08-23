import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy | RAWdeoDRIVE™',
  description: 'RAWdeoDRIVE privacy policy and customer data protection standards.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#050505] text-white pt-28 pb-28 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            PRIVACY POLICY
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            Last Updated: August 2026 · RAWdeoDRIVE™ LLC
          </p>
        </div>

        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-8 sm:p-12 space-y-6 text-zinc-300 text-xs sm:text-sm leading-relaxed font-light">
          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            1. Commitment to Client Discretion & Privacy
          </h2>
          <p>
            At RAWdeoDRIVE™, we uphold the highest standard of privacy. We collect only information strictly essential to processing your direct orders, delivering packages within the United States, verifying your account, and providing concierge support.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            2. Payment Vault & Tokenization
          </h2>
          <p>
            We <strong className="text-white">never store raw credit card numbers or banking credentials</strong> on our servers. All financial transactions are securely processed and tokenized by certified payment gateways (Stripe & PayPal) operating under PCI-DSS Level 1 compliance.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            3. Customer Identity Verification & Communications
          </h2>
          <p>
            Phone numbers provided during account registration are used exclusively for security identity verification via one-time SMS passwords (Twilio Verify). We do not send marketing text messages. All transactional order and shipment updates are communicated strictly via email.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            4. Third-Party Sharing
          </h2>
          <p>
            We do not sell, rent, or trade your personal information to data brokers. Data is shared exclusively with our contracted delivery couriers (e.g. USPS, UPS) for the sole purpose of delivering your orders to your address.
          </p>
        </div>
      </div>
    </div>
  );
}
