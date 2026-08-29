import React from 'react';
import { ShieldCheck, Lock, Smartphone, FileText, CheckCircle2 } from 'lucide-react';
import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | RAWdeoDRIVE™ Luxury Formulations',
  description: 'RAWdeoDRIVE privacy policy, customer data protection standards, and A2P 10DLC mobile messaging compliance disclosures.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-bold mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Data Protection & Privacy Governance</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            PRIVACY POLICY
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">
            Effective Date: August 26, 2026 · RAWdeoDRIVE™ LLC
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-amber-500/20 rounded-lg p-8 sm:p-12 space-y-8 text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed font-light shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-2xl">
          {/* Section 1 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-amber-800 dark:text-amber-300 flex items-center space-x-2">
              <span>1. Overview & Commitment to Discretion</span>
            </h2>
            <p>
              RAWdeoDRIVE™ LLC (&quot;RAWdeoDRIVE&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) is committed to protecting the privacy, confidentiality, and security of our clients. This Privacy Policy details how we collect, utilize, store, and safeguard your personal information when you visit <strong className="text-zinc-900 dark:text-white font-normal">rawdeodrive.com</strong>, create a client profile, purchase our botanical formulations, or interact with our concierge services.
            </p>
          </div>

          {/* Section 2: Mobile Number Non-Sharing (Twilio / A2P 10DLC Mandatory Compliance) */}
          <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border-2 border-amber-500/40 rounded-lg space-y-4">
            <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-400 font-serif-luxury text-base font-bold uppercase tracking-wider">
              <Smartphone className="w-4 h-4 text-amber-800 dark:text-amber-400 flex-shrink-0" />
              <span>2. Mobile Information & SMS Privacy Compliance (A2P 10DLC)</span>
            </div>
            
            <p className="font-medium text-zinc-900 dark:text-white">
              We maintain strict non-disclosure protections for your mobile phone number and SMS consent records:
            </p>

            <div className="p-4 bg-amber-100/80 dark:bg-amber-950/20 border border-amber-500/30 rounded text-amber-900 dark:text-amber-200/90 text-xs sm:text-sm leading-relaxed font-medium space-y-2">
              <p>
                <strong>Strict Non-Sharing Statement:</strong> Mobile information and phone numbers will not be shared with third parties or affiliates for marketing or promotional purposes under any circumstances. All the above categories exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties.
              </p>
            </div>

            <div className="space-y-2 text-zinc-700 dark:text-zinc-300 text-xs leading-relaxed">
              <p>
                <strong>Purpose of Mobile Data Collection:</strong> Mobile numbers collected during account registration, login, or checkout are used solely for account authentication, identity security verification (such as one-time passwords / OTP via Twilio Verify), critical order updates, and two-factor authentication (2FA). We do not engage in unsolicited promotional or marketing text messaging campaigns.
              </p>
              <p>
                <strong>Message Frequency:</strong> Message frequency varies depending on user authentication requests and account activity (typically 1 message per login or registration OTP verification request).
              </p>
              <p>
                <strong>Rates Disclosure:</strong> Message and data rates may apply depending on your mobile carrier plan.
              </p>
              <p>
                <strong>Opt-Out & Assistance:</strong> You can opt out of receiving SMS communications at any time by replying <strong className="text-zinc-900 dark:text-white font-mono">STOP</strong> to any text message received from us. For assistance or technical support, reply <strong className="text-zinc-900 dark:text-white font-mono">HELP</strong> or contact our concierge team at <a href="mailto:support@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline font-medium">support@rawdeodrive.com</a>.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              3. Information We Collect
            </h2>
            <p>We only collect personal information that is strictly necessary for direct commerce and account management:</p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-zinc-700 dark:text-zinc-300">
              <li><strong className="text-zinc-900 dark:text-white">Account Identification:</strong> Legal name, email address, mobile telephone number, and encrypted password credentials.</li>
              <li><strong className="text-zinc-900 dark:text-white">Shipping & Fulfillment:</strong> Delivery street address, city, state, postal code, and recipient telephone number for courier dispatch.</li>
              <li><strong className="text-zinc-900 dark:text-white">Commercial Records:</strong> Order history, batch allocation numbers, invoice totals, and concierge communication logs.</li>
            </ul>
          </div>

          {/* Section 4 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              4. Payment Vault & Level 1 PCI-DSS Security
            </h2>
            <p>
              We <strong className="text-zinc-900 dark:text-white">never store or process raw credit card numbers, debit card PINs, or sensitive banking credentials</strong> on our local servers. All financial transactions are executed through PCI-DSS Level 1 certified payment processing infrastructure (Stripe, Inc. & PayPal, Inc.) utilizing end-to-end tokenization and 256-bit SSL/TLS encryption.
            </p>
          </div>

          {/* Section 5 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              5. Third-Party Service Providers
            </h2>
            <p>
              We do not sell, rent, monetize, or trade your personal data to data brokers or advertising exchanges. Personal data is shared strictly on a need-to-know basis with vetted infrastructure providers for core business execution:
            </p>
            <ul className="list-disc list-inside space-y-1.5 pl-2 text-zinc-700 dark:text-zinc-300">
              <li><strong className="text-zinc-900 dark:text-white">Logistics Couriers:</strong> Delivery partners (e.g., USPS, UPS, FedEx) solely to transport physical shipments to your destination.</li>
              <li><strong className="text-zinc-900 dark:text-white">Authentication Infrastructure:</strong> Telecommunication verification providers (Twilio, Inc.) solely for transmitting requested security OTP codes.</li>
              <li><strong className="text-zinc-900 dark:text-white">Legal Obligations:</strong> Compliance with valid court orders, subpoenas, or applicable federal and state regulatory mandates.</li>
            </ul>
          </div>

          {/* Section 6 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              6. Client Data Rights & Deletion Requests
            </h2>
            <p>
              Under applicable US state privacy regulations (including CCPA/CPRA where applicable), you have the right to access, inspect, rectify, or request the permanent deletion of your client profile and stored data. To exercise these rights, submit a formal request to our privacy director at <a href="mailto:privacy@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline font-medium">privacy@rawdeodrive.com</a>.
            </p>
          </div>

          {/* Section 7 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              7. Contact & Inquiries
            </h2>
            <p>
              For questions concerning this Privacy Policy, our SMS compliance policies, or your data privacy:
            </p>
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded font-mono text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
              <p className="text-zinc-900 dark:text-white font-bold">RAWdeoDRIVE™ LLC — Privacy & Legal Affairs</p>
              <p>Email: <a href="mailto:privacy@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline">privacy@rawdeodrive.com</a> / <a href="mailto:support@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline">support@rawdeodrive.com</a></p>
              <p>Website: <a href="https://rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline">https://rawdeodrive.com</a></p>
              <p>Terms of Service: <Link href="/terms" className="text-amber-800 dark:text-amber-400 underline">https://rawdeodrive.com/terms</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
