'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ArrowRight, ShieldCheck, Sparkles, Truck, Check } from 'lucide-react';
import { InstagramIcon, FacebookIcon, XIcon, WhatsAppIcon } from '@/components/ui/SocialIcons';

export function Footer() {
  const pathname = usePathname();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Hide customer footer on all /admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#050507] dark:bg-[#050507] bg-[#FAF4EB] border-t border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30 text-zinc-700 dark:text-zinc-300 pt-16 pb-12 transition-colors duration-500">
      {/* Brand Value Props Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 border-b border-zinc-300 dark:border-zinc-800/80">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4">
            <div className="p-3 bg-white dark:bg-zinc-900/80 border border-amber-500/30 rounded-full text-amber-700 dark:text-amber-400 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-amber-900 dark:text-amber-300">
                100% Caffeine-Free Elixirs
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                Dual-extracted adaptogens & pure botanicals. Zero jitters, zero crashes.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4">
            <div className="p-3 bg-white dark:bg-zinc-900/80 border border-amber-500/30 rounded-full text-amber-700 dark:text-amber-400 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-amber-900 dark:text-amber-300">
                Third-Party Lab Tested
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                Rigorous assays for purity, potency, heavy metals, and zero adulterants.
              </p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-4">
            <div className="p-3 bg-white dark:bg-zinc-900/80 border border-amber-500/30 rounded-full text-amber-700 dark:text-amber-400 shadow-sm">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-amber-900 dark:text-amber-300">
                US Priority Dispatch
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                Complimentary tracked courier delivery available nationwide.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Col 1: Brand & Philosophy */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <div className="flex items-center space-x-3">
                <div className="relative w-10 h-10">
                  <Image
                    src="/assets/images/logo.png"
                    alt="RAWdeoDRIVE™ Emblem"
                    fill
                    className="object-contain"
                  />
                </div>
                <div className="relative h-6 w-32">
                  <Image
                    src="/assets/images/rawwhite.png"
                    alt="RAWdeoDRIVE™"
                    fill
                    className="object-contain object-left filter dark:brightness-110 dark:invert-0 invert contrast-125"
                  />
                </div>
              </div>
            </Link>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              RAWdeo Drive™ is a creative health culture. Beginning with one enduring truth:
              The greatest luxury is feeling faaabulous in your own body. Science provides the structure. Experience provides the meaning.
            </p>

            {/* Newsletter VIP Club */}
            <div className="pt-2">
              <span className="text-[11px] uppercase tracking-[0.25em] text-amber-800 dark:text-amber-400 font-semibold block mb-2">
                Join The Private Circle
              </span>
              {subscribed ? (
                <div className="flex items-center space-x-2 text-xs text-amber-900 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/40 border border-amber-500/30 py-2 px-3 rounded">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Welcome to the private sanctuary. Check your inbox.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex max-w-sm">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    required
                    className="bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-white text-xs px-3 py-2 rounded-l focus:outline-none focus:border-amber-500 flex-1 placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
                  />
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-amber-400 to-amber-600 text-black px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-r hover:brightness-110 transition-all flex items-center justify-center"
                    aria-label="Subscribe to newsletter"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>

            {/* Social Media Channels */}
            <div className="pt-3">
              <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-semibold block mb-2.5">
                Official Channels
              </span>
              <div className="flex items-center space-x-3">
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500/50 shadow-sm transition-all"
                  title="Instagram"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500/50 shadow-sm transition-all"
                  title="Facebook"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://x.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500/50 shadow-sm transition-all"
                  title="X (Twitter)"
                  aria-label="X (Twitter)"
                >
                  <XIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://wa.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500/50 shadow-sm transition-all"
                  title="WhatsApp"
                  aria-label="WhatsApp"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation & Shop */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.25em] font-bold text-amber-800 dark:text-amber-400">
              The Collection
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/shop" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Shop All Products
                </Link>
              </li>
              <li>
                <Link href="/products/s3x-cophee" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  S3X COPHEE™
                </Link>
              </li>
              <li>
                <Link href="/products/primus-cophee" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  PRIMUS COPHEE™ (SPC)
                </Link>
              </li>
              <li>
                <Link href="/products/raw-radiance-face-oil" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Botanical Face Oils
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Curated Catalogue
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors font-medium">
                  The Journal (Blog)
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Customer Care & Concierge */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.25em] font-bold text-amber-800 dark:text-amber-400">
              Client Concierge
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/track-order" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  User Profile & Orders
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/lab-reports" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Lab Tests & Reports
                </Link>
              </li>
              <li>
                <Link href="/documents" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Manifestos & Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Legal & Policies */}
          <div className="space-y-3">
            <h5 className="text-[11px] uppercase tracking-[0.25em] font-bold text-amber-800 dark:text-amber-400">
              Legal & Trust
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/about" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  About Our Brand
                </Link>
              </li>
              <li>
                <Link href="/shipping-policy" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Shipping Policy (USA Only)
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Refund & Return Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* FDA Disclaimer & Copyright */}
        <div className="mt-14 pt-8 border-t border-zinc-300 dark:border-zinc-900 text-center space-y-4">
          <p className="text-[11px] text-zinc-500 max-w-4xl mx-auto leading-relaxed">
            *These statements have not been evaluated by the Food and Drug Administration. RAWdeoDRIVE™ products are not intended to diagnose, treat, cure, or prevent any disease. All formulations are caffeine-free instant botanical beverage blends.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between text-[11px] text-zinc-500 pt-2">
            <div>
              © {new Date().getFullYear()} RAWdeoDRIVE™ LLC. All rights reserved. Registered Trademark.
            </div>
            <div className="mt-2 sm:mt-0 flex space-x-4">
              <span>Currency: USD ($)</span>
              <span>·</span>
              <span>Direct USA Fulfillment</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
