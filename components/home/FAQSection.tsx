'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, MessageCircle, ArrowRight } from 'lucide-react';
import { FAQData } from '@/lib/services/CMSService';

interface FAQSectionProps {
  faqs: FAQData[];
}

export default function FAQSection({ faqs }: FAQSectionProps) {
  const publishedFaqs = useMemo(() => faqs.filter((f) => f.isPublished), [faqs]);

  // Extract unique categories from published FAQs
  const categories = useMemo(() => {
    const set = new Set<string>();
    publishedFaqs.forEach((f) => {
      if (f.category) set.add(f.category);
    });
    return ['All', ...Array.from(set)];
  }, [publishedFaqs]);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First open by default

  const filteredFaqs = useMemo(() => {
    if (selectedCategory === 'All') return publishedFaqs;
    return publishedFaqs.filter(
      (f) => f.category.toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [publishedFaqs, selectedCategory]);

  if (!publishedFaqs || publishedFaqs.length === 0) {
    return null;
  }

  const toggleAccordion = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="section-noise-grain relative py-12 sm:py-20 lg:py-24 bg-[#050507] dark:bg-[#050507] bg-[#FAF4EB] border-t border-amber-500/20 w-full overflow-hidden transition-colors duration-500">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/5 dark:bg-amber-500/5 bg-amber-400/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6 sm:space-y-10 lg:space-y-14">
        {/* Section Header */}
        <div className="text-center space-y-2.5 sm:space-y-4 max-w-2xl mx-auto">
          <div className="hidden sm:inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Concierge & Knowledge Base</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-zinc-900 dark:text-white tracking-tight">
            Frequently Asked Questions
          </h2>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
            Essential clarity on our caffeine-free Cophee elixirs, organic extraction standards, daily rituals, and insured USA delivery.
          </p>
        </div>

        {/* Category Filter Pills (Slidable horizontal row on mobile with hidden scrollbar) */}
        {categories.length > 2 && (
          <div className="w-full flex items-center sm:justify-center overflow-x-auto py-2 px-1 gap-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setOpenIndex(null);
                }}
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold tracking-wider uppercase whitespace-nowrap flex-shrink-0 transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-gold-gradient text-black font-extrabold shadow-[0_0_15px_rgba(212,175,55,0.35)]'
                    : 'bg-white dark:bg-[#0A0A0D] border border-zinc-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:border-amber-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* FAQ Accordion List */}
        <div className="space-y-3 sm:space-y-4">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.id}
                className={`border rounded-lg overflow-hidden transition-all duration-300 ${
                  isOpen
                    ? 'bg-white dark:bg-[#0A0A0E] border-amber-500/50 dark:border-amber-500/40 shadow-[0_4px_20px_rgba(184,134,11,0.08)] dark:shadow-[0_0_20px_rgba(212,175,55,0.1)]'
                    : 'bg-white/85 dark:bg-[#09090C]/80 border-zinc-200 dark:border-zinc-800/90 hover:border-amber-400/50'
                }`}
              >
                <button
                  onClick={() => toggleAccordion(idx)}
                  className="w-full p-4 sm:p-6 text-left flex items-center justify-between space-x-3 sm:space-x-4 select-none"
                >
                  <div className="flex items-center space-x-2.5 sm:space-x-3.5 min-w-0">
                    <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-amber-50 dark:bg-zinc-900 border border-amber-500/30 text-amber-800 dark:text-amber-400 text-[10px] sm:text-[11px] font-mono flex items-center justify-center flex-shrink-0 font-bold">
                      {idx + 1}
                    </span>
                    <span className="font-serif-luxury font-bold text-xs sm:text-base text-zinc-900 dark:text-white tracking-wide">
                      {faq.question}
                    </span>
                  </div>

                  <div className="flex-shrink-0 text-amber-700 dark:text-amber-400 p-1 bg-zinc-100 dark:bg-zinc-900/80 rounded border border-zinc-300 dark:border-zinc-800">
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-1 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light border-t border-zinc-200 dark:border-zinc-800/60 animate-in fade-in duration-200">
                    <p className="whitespace-pre-line">{faq.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Concierge Assistance Footer Banner */}
        <div className="p-6 sm:p-8 bg-white dark:bg-[#0A0A0E] border border-[#D4AF37]/30 dark:border-amber-500/30 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-6 shadow-[0_4px_20px_rgba(184,134,11,0.08)] dark:shadow-xl">
          <div className="flex items-center space-x-4 text-center sm:text-left">
            <div className="p-3.5 bg-amber-100 dark:bg-amber-950/40 border border-amber-500/30 text-amber-800 dark:text-amber-400 rounded-full flex-shrink-0 hidden sm:block">
              <MessageCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-serif-luxury text-base font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
                Have a Private Inquiry?
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light mt-0.5">
                Our concierge is available for formulation guidance, batch assays, and bespoke client support.
              </p>
            </div>
          </div>

          <Link
            href="/contact"
            className="w-full sm:w-auto px-6 py-3 bg-transparent border border-amber-600/50 dark:border-amber-500/50 hover:border-amber-500 text-amber-900 dark:text-amber-300 hover:bg-amber-500/10 font-bold text-xs tracking-[0.2em] uppercase rounded-sm transition-all flex items-center justify-center space-x-2 flex-shrink-0 shadow-[0_0_15px_rgba(212,175,55,0.15)]"
          >
            <span>CONTACT CONCIERGE</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
