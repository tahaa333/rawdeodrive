import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight, ShieldCheck, HeartHandshake, Award } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us | The Art of Health · Creative Health Culture',
  description: 'Learn about RAWdeoDRIVE™, our creative health philosophy, and our devotion to caffeine-free botanical luxury.',
};

export default function AboutPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-20 transition-colors duration-500 min-h-screen">
      {/* Editorial Header */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>The Brand Manifesto</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif-luxury font-black text-gold-gradient tracking-tight">
          THE ART OF HEALTH.
        </h1>

        <p className="text-base sm:text-lg text-zinc-700 dark:text-zinc-300 max-w-2xl mx-auto font-light leading-relaxed">
          &ldquo;Beginning with one enduring truth: The greatest luxury is feeling faaabulous in your own body.&rdquo;
        </p>
      </section>

      {/* Main Narrative with Split Media */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative">
            <div className="relative w-full h-[450px] sm:h-[550px] rounded-lg overflow-hidden border border-[#D4AF37]/35 dark:border-amber-500/30 bg-white dark:bg-[#0B0B0E] p-4 shadow-[0_10px_35px_rgba(184,134,11,0.08)] dark:shadow-2xl group">
              <Image
                src="/assets/images/female.png"
                alt="RAWdeoDRIVE Brand Ambassador"
                fill
                className="object-cover rounded filter contrast-105 transition-transform duration-700 group-hover:scale-105"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-serif-luxury font-bold text-zinc-900 dark:text-white tracking-wide">
              Creative Health Culture
            </h2>

            <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
              RAWdeo Drive™ was born from an unapologetic conviction: health need not feel restrictive, intimidating, or joyless. It can be beautiful. Effortless. Intelligent.
            </p>

            <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
              For too long, modern wellness has demanded deprivation—swapping sensory delight for clinical austerity. We rejected that premise entirely. Every RAWdeoDRIVE™ formulation begins with <strong className="text-amber-800 dark:text-amber-300">experience</strong>—then ingredients.
            </p>

            <div className="p-6 bg-white dark:bg-zinc-950 border-l-2 border-amber-500 dark:border-amber-400 space-y-2 rounded-r shadow-sm border-y border-r border-zinc-200 dark:border-zinc-800">
              <p className="font-serif-luxury text-base text-amber-900 dark:text-amber-200 italic">
                &ldquo;Science provides the structure. Experience provides the meaning.&rdquo;
              </p>
              <span className="text-xs uppercase tracking-widest text-zinc-500 block">
                — RAWdeoDRIVE™ Formulation Principle
              </span>
            </div>

            <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
              Refinement over restriction. Enhancement over excess. An experience to savour. A pleasure to return to. A quietly bold, exhilarating elevation of everyday life.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Pillars Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-serif-luxury font-bold text-gold-gradient">
            Our Foundational Pillars
          </h2>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-2">
            The intersection of luxury fashion, premium fragrance, and avant-garde wellness.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-[#0D0D10] border border-[#D4AF37]/30 dark:border-amber-500/20 p-8 rounded-md space-y-4 hover:border-amber-400 shadow-[0_4px_20px_rgba(184,134,11,0.06)] dark:shadow-none transition-colors">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">
              Caffeine-Free Botanical Purity
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
              We replaced synthetic stimulants and caffeine jitters with dual-extracted functional mushrooms, Cordyceps, Maca, and adaptogenic masters that cultivate lasting organic stamina.
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D0D10] border border-[#D4AF37]/30 dark:border-amber-500/20 p-8 rounded-md space-y-4 hover:border-amber-400 shadow-[0_4px_20px_rgba(184,134,11,0.06)] dark:shadow-none transition-colors">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">
              Verified Scientific Structure
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
              Every batch undergoes rigorous independent laboratory testing. We publish comprehensive COAs and lab reports verifying the zero-caffeine profile and heavy metal purity.
            </p>
          </div>

          <div className="bg-white dark:bg-[#0D0D10] border border-[#D4AF37]/30 dark:border-amber-500/20 p-8 rounded-md space-y-4 hover:border-amber-400 shadow-[0_4px_20px_rgba(184,134,11,0.06)] dark:shadow-none transition-colors">
            <div className="w-12 h-12 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-500/30 flex items-center justify-center text-amber-800 dark:text-amber-400">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">
              Sensory Intimacy & Sensation
            </h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-light">
              Our formulations are designed to stimulate presence, intimacy, and full-body harmony. A ritual crafted to be savored in solitude or shared between lovers.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-28 text-center space-y-8">
        <h2 className="text-3xl sm:text-4xl font-serif-luxury font-bold text-zinc-900 dark:text-white">
          Begin Your RAWdeoDRIVE™ Journey
        </h2>
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
          <Link
            href="/shop"
            className="px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-xl hover:brightness-110 transition-all flex items-center space-x-2"
          >
            <span>EXPLORE THE COLLECTION</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/lab-reports"
            className="px-8 py-4 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500 text-xs tracking-[0.25em] uppercase rounded-sm transition-colors bg-white/60 dark:bg-transparent"
          >
            VIEW LAB ASSAYS
          </Link>
        </div>
      </section>
    </div>
  );
}
