'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Sparkles, Flame, Zap, ShieldCheck } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { useCart } from '@/lib/cart/CartContext';

export function ProductShowcase() {
  const { addItem } = useCart();

  const handleQuickAddS3X = () => {
    addItem({
      id: 'prod_s3x_cophee_01',
      name: 'S3X COPHEE™',
      slug: 's3x-cophee',
      sku: 'RDD-S3X-001',
      price: 48.0,
      salePrice: 42.0,
      thumbnailUrl: '/assets/images/s3x-cophee.png',
    });
  };

  const handleQuickAddPrimus = () => {
    addItem({
      id: 'prod_primus_cophee_02',
      name: 'PRIMUS COPHEE™ (SPC)',
      slug: 'primus-cophee',
      sku: 'RDD-PRM-002',
      price: 52.0,
      salePrice: 45.0,
      thumbnailUrl: '/assets/images/primus.png',
    });
  };

  return (
    <div className="space-y-24 py-16">
      {/* ================= SECTION 1: S3X COPHEE CAMPAIGN ================= */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0D080A] via-[#140C10] to-[#0A0507] border-y border-amber-500/20 py-20 lg:py-28">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-950/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Visual Media Column */}
            <div className="lg:col-span-6 order-2 lg:order-1 relative">
              <div className="relative w-full h-[380px] sm:h-[480px] lg:h-[540px] rounded-lg overflow-hidden border border-amber-500/30 bg-[#070506] shadow-[0_20px_60px_rgba(0,0,0,0.9)] p-6 flex items-center justify-center group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                <Image
                  src="/assets/images/s3x-cophee.png"
                  alt="S3X COPHEE Luxury Campaign"
                  fill
                  className="object-contain p-6 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-6 left-6 z-20">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold block">
                    Sensual Formulation No. 01
                  </span>
                  <span className="text-sm font-serif-luxury text-white">
                    Organic Maca · Horny Goat Weed · Raw Cacao
                  </span>
                </div>
              </div>
            </div>

            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-950/40 border border-red-500/30 text-amber-300 text-xs tracking-[0.25em] uppercase font-semibold">
                <Flame className="w-3.5 h-3.5 text-red-400" />
                <span>The Sensual Awakening</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
                S3X COPHEE™
              </h2>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-light">
                An experience to savour. A pleasure to return to. S3X COPHEE is an intimate botanical elixir engineered to ignite presence, physical endurance, and full-body vitality.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">100% Caffeine-Free:</strong> No afternoon crashes, anxiety, or sleep disruptions.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Botanical Adaptogens:</strong> Ashwagandha KSM-66 & Maca root for deep stress equilibrium.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Velvet Roast Aroma:</strong> Rich roasted chicory, dandelion, and pure dark cacao notes.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                  onClick={handleQuickAddS3X}
                  className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-bold text-xs tracking-[0.2em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 transition-all flex items-center justify-center space-x-2"
                >
                  <span>ADD TO CART · {formatPrice(42.0)}</span>
                </button>

                <Link
                  href="/products/s3x-cophee"
                  className="w-full sm:w-auto px-6 py-4 border border-zinc-700 text-zinc-300 hover:text-amber-300 hover:border-amber-500/50 text-xs tracking-[0.2em] uppercase rounded-sm transition-colors flex items-center justify-center space-x-2"
                >
                  <span>EXPERIENCE DETAILS</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2: PRIMUS COPHEE (SPC) CAMPAIGN ================= */}
      <section className="relative overflow-hidden bg-gradient-to-l from-[#080B0F] via-[#0D1219] to-[#06080B] border-y border-amber-500/20 py-20 lg:py-28">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-950/20 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-950/40 border border-blue-500/30 text-amber-300 text-xs tracking-[0.25em] uppercase font-semibold">
                <Zap className="w-3.5 h-3.5 text-blue-400" />
                <span>Supreme Performance Formulation</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
                PRIMUS COPHEE™ (SPC)
              </h2>

              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-light">
                Science provides the structure. Experience provides the meaning. PRIMUS COPHEE (SPC) represents the apex of cognitive clarity, clean stamina, and rapid cellular recovery.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Dual-Extracted Cordyceps:</strong> Direct ATP cellular fuel for stamina and respiratory depth.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Pure Himalayan Shilajit:</strong> Fulvic mineral complex for unyielding cognitive focus.
                  </p>
                </div>
                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-300">
                    <strong className="text-white">Lion's Mane Synergy:</strong> Supports neuro-regeneration, flow state, and memory recall.
                  </p>
                </div>
              </div>

              <div className="pt-4 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                <button
                  onClick={handleQuickAddPrimus}
                  className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-bold text-xs tracking-[0.2em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 transition-all flex items-center justify-center space-x-2"
                >
                  <span>ADD TO CART · {formatPrice(45.0)}</span>
                </button>

                <Link
                  href="/products/primus-cophee"
                  className="w-full sm:w-auto px-6 py-4 border border-zinc-700 text-zinc-300 hover:text-amber-300 hover:border-amber-500/50 text-xs tracking-[0.2em] uppercase rounded-sm transition-colors flex items-center justify-center space-x-2"
                >
                  <span>EXPERIENCE DETAILS</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Visual Media Column */}
            <div className="lg:col-span-6 relative">
              <div className="relative w-full h-[380px] sm:h-[480px] lg:h-[540px] rounded-lg overflow-hidden border border-amber-500/30 bg-[#06080B] shadow-[0_20px_60px_rgba(0,0,0,0.9)] p-6 flex items-center justify-center group">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                <Image
                  src="/assets/images/primus.png"
                  alt="PRIMUS COPHEE SPC Luxury Campaign"
                  fill
                  className="object-contain p-6 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute bottom-6 left-6 z-20">
                  <span className="text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold block">
                    Performance Formulation No. 02
                  </span>
                  <span className="text-sm font-serif-luxury text-white">
                    Cordyceps Militaris · Himalayan Shilajit · Lion's Mane
                  </span>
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
