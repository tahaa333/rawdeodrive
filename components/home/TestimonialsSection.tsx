'use client';

import React from 'react';
import Image from 'next/image';
import { Star, ShieldCheck, Sparkles, Quote, Tag } from 'lucide-react';
import { TestimonialData } from '@/lib/services/CMSService';

interface TestimonialsSectionProps {
  testimonials: TestimonialData[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  // Filter for featured & published testimonials
  const featured = testimonials.filter((t) => t.isPublished);

  if (!featured || featured.length === 0) {
    return null;
  }

  return (
    <section className="relative py-24 bg-[#070709]/90 backdrop-blur-md border-t border-amber-500/20 w-full overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-950/40 border border-amber-500/30 text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Client Endorsements & Experiences</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-white tracking-tight">
            Voices of the RAWdeoDRIVE™ Circle
          </h2>

          <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
            Refined experiences shared by our private circle of connoisseurs, somatic practitioners, and visionary leaders.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featured.map((item) => (
            <div
              key={item.id}
              className="bg-[#0C0C0F]/90 border border-zinc-800 hover:border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl transition-all duration-300 hover:-translate-y-1 relative flex flex-col justify-between group"
            >
              {/* Top Row: Stars + Product Tag */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < item.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-zinc-700'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center space-x-1 text-[10px] text-emerald-400 font-mono font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Verified Client</span>
                  </div>
                </div>

                {/* Product Mention Tag */}
                {item.productTag && (
                  <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-zinc-950 border border-zinc-800 rounded text-[10px] text-amber-300/90 font-mono font-semibold">
                    <Tag className="w-3 h-3 text-amber-400" />
                    <span>{item.productTag}</span>
                  </div>
                )}

                {/* Quote Narrative */}
                <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-light italic relative">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              {/* Bottom Row: Client Identity */}
              <div className="pt-4 border-t border-zinc-800/80 flex items-center space-x-3.5 mt-4">
                {item.avatarUrl ? (
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-zinc-900 flex-shrink-0 shadow-[0_0_10px_rgba(212,175,55,0.2)]">
                    <Image
                      src={item.avatarUrl}
                      alt={item.clientName}
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-zinc-900 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-xs font-mono flex-shrink-0">
                    {item.clientName.charAt(0)}
                  </div>
                )}

                <div>
                  <h3 className="font-bold text-white text-sm font-serif-luxury tracking-wide">
                    {item.clientName}
                  </h3>
                  <p className="text-[11px] text-zinc-400 font-light">
                    {item.clientRole} {item.location ? `· ${item.location}` : ''}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
