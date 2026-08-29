import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { FileText, Shield, Smartphone, AlertCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Terms & Conditions | RAWdeoDRIVE™ Luxury Formulations',
  description: 'Terms and conditions governing the purchase of RAWdeoDRIVE products, site access, and mobile SMS service terms.',
};

export default function TermsPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-bold mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Commercial & Legal Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            TERMS & CONDITIONS
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-mono">
            Effective Date: August 26, 2026 · RAWdeoDRIVE™ LLC
          </p>
        </div>

        {/* Content Container */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-amber-500/20 rounded-lg p-8 sm:p-12 space-y-8 text-zinc-700 dark:text-zinc-300 text-xs sm:text-sm leading-relaxed font-light shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-2xl">
          {/* Section 1 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-amber-800 dark:text-amber-300">
              1. Acceptance of Terms & Conditions
            </h2>
            <p>
              Welcome to <strong className="text-zinc-900 dark:text-white font-normal">rawdeodrive.com</strong>, operated by RAWdeoDRIVE™ LLC (&quot;RAWdeoDRIVE&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;). By accessing our website, creating an account, or purchasing our botanical Cophee beverages and skincare formulations, you agree to be bound by these Terms & Conditions, our Privacy Policy, and all applicable laws and regulations in the United States. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              2. Botanical Formulations & FDA Compliance Notice
            </h2>
            <p>
              RAWdeoDRIVE™ formulations (including S3X COPHEE™, PRIMUS COPHEE™, Sovereign Beard Nectar, and Raw Radiance Facial Elixir) are caffeine-free instant botanical blends and cosmetic oils. 
            </p>
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs text-zinc-600 dark:text-zinc-400 italic">
              <strong>FDA Notice:</strong> The statements made on this website have not been evaluated by the Food and Drug Administration (FDA). These products are not intended to diagnose, treat, cure, or prevent any illness or disease. Always consult your physician prior to using botanical extracts if you are pregnant, nursing, taking prescription medications, or have a medical condition.
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              3. Pricing, Orders & Currency
            </h2>
            <p>
              All prices displayed on rawdeodrive.com are quoted in United States Dollars (USD $). We reserve the right to modify prices, discontinue formulations, or update product specifications at any time without prior notice. In the event an item is listed at an incorrect price due to typographical error, we reserve the right to cancel or refuse any orders placed for that item.
            </p>
          </div>

          {/* Section 4 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              4. Permitted Shipping Territory & Fulfillment
            </h2>
            <p>
              RAWdeoDRIVE™ currently fulfills orders exclusively within the fifty (50) United States and the District of Columbia. Orders submitted with delivery addresses outside the United States will be automatically canceled and refunded. Delivery estimates provided at checkout are estimates only and are subject to courier transit conditions.
            </p>
          </div>

          {/* Section 5: Mobile Messaging Terms (A2P 10DLC & TCR Mandatory Compliance) */}
          <div className="p-6 bg-zinc-50 dark:bg-zinc-950 border-2 border-amber-500/40 rounded-lg space-y-4">
            <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-400 font-serif-luxury text-base font-bold uppercase tracking-wider">
              <Smartphone className="w-4 h-4 text-amber-800 dark:text-amber-400 flex-shrink-0" />
              <span>5. Mobile Messaging & SMS Terms of Service (A2P 10DLC Compliance)</span>
            </div>

            <p className="text-zinc-700 dark:text-zinc-300 text-xs leading-relaxed">
              RAWdeoDRIVE™ provides an SMS-based verification and notification service (&quot;SMS Service&quot;) to enhance your account security:
            </p>

            <div className="space-y-3 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
              <p>
                <strong>Program Description:</strong> When you provide your mobile telephone number during account registration or sign-in on rawdeodrive.com, we send a one-time password (OTP) via SMS to authenticate your identity and verify your account. We do not use this campaign for unsolicited marketing or promotional messages.
              </p>

              <p>
                <strong>Message Frequency:</strong> Message frequency varies based on your login and verification requests (typically 1 SMS per authentication request).
              </p>

              <p>
                <strong>Rates Disclosure:</strong> <strong className="text-amber-800 dark:text-amber-300">Message and data rates may apply</strong> for any messages sent to you from us and to us from you. If you have questions about your text or data plan, please contact your wireless provider.
              </p>

              <p>
                <strong>Opt-Out & Cancellation Instructions (STOP):</strong> You can cancel the SMS service at any time. Simply text <strong className="text-zinc-900 dark:text-white font-mono">STOP</strong> to our number. Upon sending &apos;STOP&apos;, we will send a confirmation SMS confirming that you have been unsubscribed. Following this confirmation, you will no longer receive SMS messages from us unless you explicitly request a new verification code during a future login.
              </p>

              <p>
                <strong>Customer Support & Assistance (HELP):</strong> If you experience any issues with the messaging service, reply with the keyword <strong className="text-zinc-900 dark:text-white font-mono">HELP</strong> for assistance, or contact our concierge support team directly at <a href="mailto:support@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline font-medium">support@rawdeodrive.com</a>.
              </p>

              <p>
                <strong>Carrier Liability Disclaimer:</strong> Mobile carriers (including but not limited to AT&T, Verizon Wireless, T-Mobile, Sprint, and regional carriers) are not liable for delayed or undelivered messages.
              </p>

              <p>
                <strong>Privacy Commitment:</strong> We respect your privacy. Mobile numbers and text messaging opt-in data will not be shared with third parties or affiliates for marketing purposes. Please review our full <Link href="/privacy-policy" className="text-amber-800 dark:text-amber-400 underline font-medium">Privacy Policy</Link> for comprehensive details.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              6. Intellectual Property Rights
            </h2>
            <p>
              All trademarks, trade names, logos, formulations, text, imagery, and design elements featured on rawdeodrive.com are the exclusive property of RAWdeoDRIVE™ LLC and are protected by United States and international copyright and trademark legislation. Unauthorized reproduction or commercial exploitation is strictly prohibited.
            </p>
          </div>

          {/* Section 7 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              7. Governing Law & Jurisdiction
            </h2>
            <p>
              These Terms & Conditions shall be governed by and construed in accordance with the laws of the United States and the State of jurisdiction where RAWdeoDRIVE™ LLC is registered, without regard to its conflict of law provisions.
            </p>
          </div>

          {/* Section 8 */}
          <div className="space-y-3">
            <h2 className="font-serif-luxury text-lg font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              8. Contact & Concierge Support
            </h2>
            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded font-mono text-xs text-zinc-600 dark:text-zinc-400 space-y-1">
              <p className="text-zinc-900 dark:text-white font-bold">RAWdeoDRIVE™ LLC — Client Relations & Compliance</p>
              <p>Email: <a href="mailto:support@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline">support@rawdeodrive.com</a></p>
              <p>Website: <a href="https://rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline">https://rawdeodrive.com</a></p>
              <p>Privacy Policy: <Link href="/privacy-policy" className="text-amber-800 dark:text-amber-400 underline">https://rawdeodrive.com/privacy-policy</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
