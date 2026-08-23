'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { MockHeroSlide } from '@/lib/db/mockStore';

interface HeroCarouselProps {
  slides: MockHeroSlide[];
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const totalSlides = slides.length || 1;

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  // Auto-play interval
  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const interval = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(interval);
  }, [isPaused, nextSlide, totalSlides]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') nextSlide();
      if (e.key === 'ArrowLeft') prevSlide();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nextSlide, prevSlide]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    if (distance > 50) {
      nextSlide();
    } else if (distance < -50) {
      prevSlide();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  if (!slides || slides.length === 0) return null;

  return (
    <section
      className="relative w-full min-h-[90vh] lg:min-h-[95vh] bg-[#050505] overflow-hidden flex items-center pt-24 pb-16 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      aria-roledescription="carousel"
      aria-label="RAWdeoDRIVE Luxury Hero Showcase"
    >
      {/* Background Ambience & Lighting */}
      <div className="absolute inset-0 bg-dark-radial pointer-events-none opacity-90" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Slides Container */}
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id || index}
              className={`transition-all duration-1000 ease-in-out ${
                isActive
                  ? 'opacity-100 translate-x-0 relative z-20 pointer-events-auto'
                  : 'opacity-0 absolute inset-0 pointer-events-none translate-x-12'
              }`}
              aria-hidden={!isActive}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center min-h-[70vh]">
                {/* Text / Copy Column */}
                <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                  {/* Big Editorial Title */}
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-serif-luxury font-black text-gold-gradient tracking-tight leading-[1.1]">
                    {slide.title}
                  </h1>

                  {/* Brand Statement / Tagline */}
                  {slide.tagline && (
                    <p className="text-sm sm:text-base tracking-[0.2em] text-zinc-300 uppercase font-medium">
                      {slide.tagline}
                    </p>
                  )}

                  {/* Body Description */}
                  <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl mx-auto lg:mx-0 font-light">
                    {slide.description}
                  </p>

                  {/* CTA Action Buttons */}
                  <div className="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-4 sm:space-y-0 sm:space-x-5">
                    <Link
                      href={slide.ctaUrl || '/shop'}
                      className="w-full sm:w-auto px-8 py-4 bg-gold-gradient text-black font-bold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:shadow-[0_0_35px_rgba(212,175,55,0.6)] hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                    >
                      <span>{slide.ctaText || 'SHOP NOW'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>

                    {slide.secondaryCtaText && slide.secondaryCtaUrl && (
                      <Link
                        href={slide.secondaryCtaUrl}
                        className="w-full sm:w-auto px-8 py-4 bg-transparent border border-amber-500/40 text-amber-300 font-semibold text-xs tracking-[0.25em] uppercase rounded-sm hover:bg-amber-500/10 hover:border-amber-400 transition-all duration-300 flex items-center justify-center"
                      >
                        {slide.secondaryCtaText}
                      </Link>
                    )}
                  </div>
                </div>

                {/* Hero Imagery Column */}
                <div className="lg:col-span-5 flex justify-center items-center relative">
                  <div className="relative w-[300px] h-[340px] sm:w-[400px] sm:h-[450px] lg:w-[450px] lg:h-[500px] group">
                    {/* Glowing Backdrop halo */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-amber-300/10 rounded-3xl blur-2xl transform group-hover:scale-110 transition-transform duration-700 pointer-events-none" />
                    
                    <div
                      className={`relative w-full h-full flex items-center justify-center p-4 ${
                        index === 0
                          ? 'border-none bg-transparent shadow-none'
                          : 'rounded-2xl overflow-hidden border border-amber-500/30 bg-zinc-950/60 shadow-[0_20px_50px_rgba(0,0,0,0.9)]'
                      }`}
                    >
                      <Image
                        src={slide.imageUrl || '/assets/images/gold-logo.png'}
                        alt={slide.title}
                        fill
                        className={`object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-105 ${
                          index === 0 ? 'drop-shadow-[0_0_30px_rgba(212,175,55,0.45)]' : ''
                        }`}
                        priority={index === 0}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual Slide Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="hidden md:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/60 border border-amber-500/30 text-amber-300 hover:text-white hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 shadow-xl"
        aria-label="Previous Slide"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        onClick={nextSlide}
        className="hidden md:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-black/60 border border-amber-500/30 text-amber-300 hover:text-white hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 shadow-xl"
        aria-label="Next Slide"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Indicators / Progress Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-3">
        {slides.map((_, dotIdx) => (
          <button
            key={dotIdx}
            onClick={() => setCurrentSlide(dotIdx)}
            className={`transition-all duration-500 rounded-full ${
              dotIdx === currentSlide
                ? 'w-10 h-2 bg-gradient-to-r from-amber-300 to-amber-500 shadow-[0_0_10px_rgba(212,175,55,0.8)]'
                : 'w-2.5 h-2.5 bg-zinc-700 hover:bg-zinc-500'
            }`}
            aria-label={`Go to slide ${dotIdx + 1}`}
            aria-current={dotIdx === currentSlide}
          />
        ))}
      </div>
    </section>
  );
}

export default HeroCarousel;
