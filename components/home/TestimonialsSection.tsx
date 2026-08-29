'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { Star, ShieldCheck, Sparkles, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import { TestimonialData } from '@/lib/services/CMSService';

interface TestimonialsSectionProps {
  testimonials: TestimonialData[];
}

export default function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  // Filter for published testimonials
  const published = useMemo(() => {
    return testimonials.filter((t) => t.isPublished);
  }, [testimonials]);

  // Group testimonials into chunks of exactly 2 items per slide (for both PC and Mobile)
  const slides = useMemo(() => {
    if (!published || published.length === 0) return [];
    const chunks: TestimonialData[][] = [];
    for (let i = 0; i < published.length; i += 2) {
      chunks.push(published.slice(i, i + 2));
    }
    return chunks;
  }, [published]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const totalSlides = slides.length;

  const nextSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    if (totalSlides <= 1) return;
    setCurrentSlide((prev) => (prev === 0 ? totalSlides - 1 : prev - 1));
  }, [totalSlides]);

  // Auto-slide effect (every 5.5 seconds unless paused)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 5500);
    return () => clearInterval(interval);
  }, [totalSlides, isPaused, nextSlide]);

  // Handle touch swiping for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchStartX - touchEndX;
    if (diff > 50) {
      nextSlide();
    } else if (diff < -50) {
      prevSlide();
    }
    setTouchStartX(null);
  };

  if (!published || published.length === 0 || totalSlides === 0) {
    return null;
  }

  const activeTestimonials = slides[currentSlide] || [];

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative py-12 sm:py-20 lg:py-24 bg-transparent border-t border-amber-500/20 w-full overflow-hidden select-none"
    >
      {/* Subtle background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/5 dark:bg-amber-500/5 bg-amber-400/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6 sm:space-y-10 lg:space-y-12">
        {/* Section Header */}
        <div className="text-center space-y-2.5 sm:space-y-4 max-w-3xl mx-auto">
          {/* Pill is hidden on mobile screens, shown on sm+ */}
          <div className="hidden sm:inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Client Endorsements & Experiences</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-zinc-900 dark:text-white tracking-tight">
            Voices of the RAWdeoDRIVE™ Circle
          </h2>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light leading-relaxed">
            Refined experiences shared by our private circle of connoisseurs, somatic practitioners, and visionary leaders.
          </p>
        </div>

        {/* Carousel Container (Touch-enabled, 2 items per slide) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="relative min-h-[250px] sm:min-h-[320px] transition-all duration-500"
        >
          {/* Slide items (2 testimonials per slide) */}
          <div
            key={currentSlide}
            className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 animate-in fade-in duration-500"
          >
            {activeTestimonials.map((item) => (
              <div
                key={item.id}
                className="bg-white/85 dark:bg-[#0C0C0F]/65 backdrop-blur-md border border-[#D4AF37]/30 dark:border-zinc-800/80 hover:border-amber-500 dark:hover:border-amber-500/50 rounded-lg p-4 sm:p-8 space-y-4 sm:space-y-6 shadow-[0_4px_20px_rgba(184,134,11,0.06)] dark:shadow-xl transition-all duration-300 relative flex flex-col justify-between group"
              >
                {/* Top Row: Stars + Verified Badge + Tag */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < item.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-300 dark:text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center space-x-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified Client</span>
                    </div>
                  </div>

                  {/* Product Tag */}
                  {item.productTag && (
                    <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-amber-50 dark:bg-zinc-950 border border-amber-200 dark:border-zinc-800 rounded text-[10px] text-amber-900 dark:text-amber-300/90 font-mono font-semibold">
                      <Tag className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                      <span>{item.productTag}</span>
                    </div>
                  )}

                  {/* Quote */}
                  <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed font-light italic relative">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                {/* Bottom Row: Client Avatar & Identity */}
                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center space-x-3.5 mt-4">
                  {item.avatarUrl ? (
                    <div className="relative w-10 h-10 rounded-full overflow-hidden border border-amber-500/40 bg-zinc-100 dark:bg-zinc-900 flex-shrink-0 shadow-[0_0_10px_rgba(212,175,55,0.2)]">
                      <Image
                        src={item.avatarUrl}
                        alt={item.clientName}
                        fill
                        className="object-contain"
                      />
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-amber-500/40 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold text-xs font-mono flex-shrink-0">
                      {item.clientName.charAt(0)}
                    </div>
                  )}

                  <div>
                    <h3 className="font-bold text-zinc-900 dark:text-white text-sm font-serif-luxury tracking-wide">
                      {item.clientName}
                    </h3>
                    <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-light">
                      {item.clientRole} {item.location ? `· ${item.location}` : ''}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Carousel Navigation Controls & Indicators (Only shown if > 1 slide) */}
        {totalSlides > 1 && (
          <div className="flex items-center justify-between pt-2">
            {/* Prev Button */}
            <button
              onClick={prevSlide}
              aria-label="Previous testimonials slide"
              className="p-2.5 rounded-full bg-white dark:bg-zinc-900/90 border border-zinc-300 dark:border-zinc-800 hover:border-amber-400 text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-all shadow-md active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Slide Indicator Dots */}
            <div className="flex items-center space-x-2">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    currentSlide === idx
                      ? 'w-8 bg-gold-gradient shadow-[0_0_10px_rgba(212,175,55,0.5)]'
                      : 'w-2 bg-zinc-300 dark:bg-zinc-800 hover:bg-zinc-400 dark:hover:bg-zinc-700'
                  }`}
                />
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={nextSlide}
              aria-label="Next testimonials slide"
              className="p-2.5 rounded-full bg-white dark:bg-zinc-900/90 border border-zinc-300 dark:border-zinc-800 hover:border-amber-400 text-zinc-700 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-amber-300 transition-all shadow-md active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
