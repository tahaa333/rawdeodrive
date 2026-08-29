'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Coffee } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export function ProductShowcase() {
  return (
    <div className="space-y-10 sm:space-y-16 py-6 sm:py-12">
      {/* ================= SECTION 1: S3X COPHEE CAMPAIGN ================= */}
      <section className="relative overflow-hidden bg-black/40 dark:bg-black/40 bg-[#F4ECE1]/85 backdrop-blur-xl border-y border-amber-500/30 dark:border-amber-500/30 border-[#D4AF37]/35 py-10 sm:py-16 lg:py-20 shadow-2xl transition-colors duration-500">
        {/* Ambient Subtle Glow */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-950/20 dark:bg-red-950/20 bg-amber-500/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-amber-950/15 dark:bg-amber-950/15 bg-amber-400/10 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            {/* Visual Media Column with Creative Framing & Corner Lips */}
            <div className="lg:col-span-6 order-2 lg:order-1 relative">
              <div className="relative w-full h-[290px] sm:h-[420px] lg:h-[500px] rounded-2xl bg-black/60 dark:bg-black/60 bg-white/90 backdrop-blur-md border border-amber-500/40 dark:border-amber-500/40 border-[#D4AF37]/40 p-4 sm:p-8 flex items-center justify-center shadow-[0_25px_70px_rgba(0,0,0,0.8),0_0_35px_rgba(212,175,55,0.15)] dark:shadow-[0_25px_70px_rgba(0,0,0,0.8),0_0_35px_rgba(212,175,55,0.15)] shadow-[0_15px_50px_rgba(184,134,11,0.1)] group">
                {/* Inner Gold Inset Frame */}
                <div className="absolute inset-2.5 sm:inset-3 border border-amber-500/25 dark:border-amber-500/25 border-amber-600/30 rounded-xl pointer-events-none" />

                {/* Top-Right & Bottom-Left Gold Corner Accents */}
                <div className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-r-2 border-amber-500 dark:border-amber-400 pointer-events-none" />
                <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-l-2 border-amber-500 dark:border-amber-400 pointer-events-none" />

                {/* Top Left Corner: Lips Left Image */}
                <div className="absolute -top-3.5 -left-3.5 sm:-top-6 sm:-left-6 w-14 h-14 sm:w-24 sm:h-24 z-30 pointer-events-none drop-shadow-[0_0_15px_rgba(212,175,55,0.45)]">
                  <Image
                    src="/assets/images/lips-left.png"
                    alt="Sensual Artwork Left"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>

                {/* Bottom Right Corner: Lips Red Right Image */}
                <div className="absolute -bottom-3.5 -right-3.5 sm:-bottom-6 sm:-right-6 w-14 h-14 sm:w-24 sm:h-24 z-30 pointer-events-none drop-shadow-[0_0_15px_rgba(220,38,38,0.55)]">
                  <Image
                    src="/assets/images/lips-red-right.png"
                    alt="Sensual Artwork Right"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>

                {/* Main Product Image */}
                <div className="relative w-full h-full">
                  <Image
                    src="/assets/images/s3x-cophee.png"
                    alt="S3X COPHEE Luxury Campaign"
                    fill
                    unoptimized
                    className="object-contain p-4 sm:p-8 transition-transform duration-700 group-hover:scale-105 drop-shadow-[0_0_25px_rgba(212,175,55,0.25)]"
                  />
                </div>

                {/* Lower Formulation Label */}
                <div className="absolute bottom-3.5 sm:bottom-5 left-3.5 sm:left-5 right-3.5 sm:right-5 z-20 bg-black/80 dark:bg-black/80 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-amber-500/30 dark:border-amber-500/30 border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1 shadow-lg">
                  <div>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400 font-bold block">
                      Sensual Formulation No. 01
                    </span>
                    <span className="text-[11px] sm:text-xs font-serif-luxury text-zinc-800 dark:text-white font-medium">
                      Organic Maca · Horny Goat Weed · Raw Cacao
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-4 sm:space-y-6 text-left">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
                S3X COPHEE™
              </h2>

              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                An experience to savour. A pleasure to return to. S3X COPHEE is an intimate botanical elixir engineered to ignite presence, physical endurance, and full-body vitality.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">100% Caffeine-Free:</strong> No afternoon crashes, anxiety, or sleep disruptions.
                  </p>
                </div>
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Botanical Adaptogens:</strong> Ashwagandha KSM-66 & Maca root for deep stress equilibrium.
                  </p>
                </div>
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Velvet Roast Aroma:</strong> Rich roasted chicory, dandelion, and pure dark cacao notes.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  href="/products/s3x-cophee"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gold-gradient text-black font-extrabold text-[11px] sm:text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase rounded shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 text-center"
                >
                  <span className="whitespace-nowrap">VIEW FORMULATION · {formatPrice(42.0)}</span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: PRIMUS COPHEE (SPC) CAMPAIGN ================= */}
      <section className="relative overflow-hidden bg-black/40 dark:bg-black/40 bg-[#F4ECE1]/85 backdrop-blur-xl border-y border-amber-500/30 dark:border-amber-500/30 border-[#D4AF37]/35 py-10 sm:py-16 lg:py-20 shadow-2xl transition-colors duration-500">
        {/* Ambient Subtle Glow */}
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-950/20 dark:bg-blue-950/20 bg-amber-400/10 rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-amber-950/15 dark:bg-amber-950/15 bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-6 text-left">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
                PRIMUS COPHEE™ (SPC)
              </h2>

              <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                Science provides the structure. Experience provides the meaning. PRIMUS COPHEE (SPC) represents the apex of cognitive clarity, clean stamina, and rapid cellular recovery.
              </p>

              <div className="space-y-3.5 pt-2">
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Dual-Extracted Cordyceps:</strong> Direct ATP cellular fuel for stamina and respiratory depth.
                  </p>
                </div>
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Pure Himalayan Shilajit:</strong> Fulvic mineral complex for unyielding cognitive focus.
                  </p>
                </div>
                <div className="flex items-start space-x-3.5">
                  <Coffee className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                    <strong className="text-zinc-900 dark:text-white">Lion&apos;s Mane Synergy:</strong> Supports neuro-regeneration, flow state, and memory recall.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <Link
                  href="/products/primus-cophee"
                  className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-gold-gradient text-black font-extrabold text-[11px] sm:text-xs tracking-[0.15em] sm:tracking-[0.2em] uppercase rounded shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 text-center"
                >
                  <span className="whitespace-nowrap">VIEW FORMULATION · {formatPrice(45.0)}</span>
                  <ArrowRight className="w-4 h-4 flex-shrink-0" />
                </Link>
              </div>
            </div>

            {/* Visual Media Column with Creative Framing & Corner Lips */}
            <div className="lg:col-span-6 relative">
              <div className="relative w-full h-[290px] sm:h-[420px] lg:h-[500px] rounded-2xl bg-black/60 dark:bg-black/60 bg-white/90 backdrop-blur-md border border-amber-500/40 dark:border-amber-500/40 border-[#D4AF37]/40 p-4 sm:p-8 flex items-center justify-center shadow-[0_25px_70px_rgba(0,0,0,0.8),0_0_35px_rgba(212,175,55,0.15)] dark:shadow-[0_25px_70px_rgba(0,0,0,0.8),0_0_35px_rgba(212,175,55,0.15)] shadow-[0_15px_50px_rgba(184,134,11,0.1)] group">
                {/* Inner Gold Inset Frame */}
                <div className="absolute inset-2.5 sm:inset-3 border border-amber-500/25 dark:border-amber-500/25 border-amber-600/30 rounded-xl pointer-events-none" />

                {/* Top-Right & Bottom-Left Gold Corner Accents */}
                <div className="absolute top-2.5 sm:top-3 right-2.5 sm:right-3 w-4 h-4 sm:w-5 sm:h-5 border-t-2 border-r-2 border-amber-500 dark:border-amber-400 pointer-events-none" />
                <div className="absolute bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 w-4 h-4 sm:w-5 sm:h-5 border-b-2 border-l-2 border-amber-500 dark:border-amber-400 pointer-events-none" />

                {/* Top Left Corner: Lips Left Image */}
                <div className="absolute -top-3.5 -left-3.5 sm:-top-6 sm:-left-6 w-14 h-14 sm:w-24 sm:h-24 z-30 pointer-events-none drop-shadow-[0_0_15px_rgba(212,175,55,0.45)]">
                  <Image
                    src="/assets/images/lips-left.png"
                    alt="Sensual Artwork Left"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>

                {/* Bottom Right Corner: Lips Red Right Image */}
                <div className="absolute -bottom-3.5 -right-3.5 sm:-bottom-6 sm:-right-6 w-14 h-14 sm:w-24 sm:h-24 z-30 pointer-events-none drop-shadow-[0_0_15px_rgba(220,38,38,0.55)]">
                  <Image
                    src="/assets/images/lips-red-right.png"
                    alt="Sensual Artwork Right"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>

                {/* Main Product Image */}
                <div className="relative w-full h-full">
                  <Image
                    src="/assets/images/primus.png"
                    alt="PRIMUS COPHEE Luxury Campaign"
                    fill
                    unoptimized
                    className="object-contain p-4 sm:p-8 transition-transform duration-700 group-hover:scale-105 drop-shadow-[0_0_25px_rgba(212,175,55,0.25)]"
                  />
                </div>

                {/* Lower Formulation Label */}
                <div className="absolute bottom-3.5 sm:bottom-5 left-3.5 sm:left-5 right-3.5 sm:right-5 z-20 bg-black/80 dark:bg-black/80 bg-white/95 backdrop-blur-md px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg border border-amber-500/30 dark:border-amber-500/30 border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-1 shadow-lg">
                  <div>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400 font-bold block">
                      Performance Formulation No. 02
                    </span>
                    <span className="text-[11px] sm:text-xs font-serif-luxury text-zinc-800 dark:text-white font-medium">
                      Himalayan Shilajit · Dual Cordyceps · Lion&apos;s Mane
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ProductShowcase;
