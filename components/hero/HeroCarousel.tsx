'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Sparkles, ArrowRight } from 'lucide-react';
import { HeroSlideData } from '@/lib/services/CMSService';

interface HeroCarouselProps {
  slides: HeroSlideData[];
}

function getSlideImageUrl(slide: any): string {
  const img = (slide?.imageUrl || '').trim();
  if (!img) return '/assets/images/gold-logo.png';
  if (img.startsWith('http://') || img.startsWith('https://') || img.startsWith('/')) {
    return img;
  }
  if (img.startsWith('assets/')) {
    return `/${img}`;
  }
  if (img.includes('beard') || img.includes('face') || img.includes('primus') || img.includes('s3x')) {
    return `/assets/products/${img}`;
  }
  return `/assets/images/${img}`;
}

export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const activeSlides = (slides || []).filter((s) => s.isActive !== false);
  const totalSlides = activeSlides.length || 1;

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

  if (!activeSlides || activeSlides.length === 0) return null;

  return (
    <section
      className="relative w-full min-h-[80vh] sm:min-h-[88vh] lg:min-h-[95vh] bg-[#050505] dark:bg-[#050505] bg-[#FBF9F5] overflow-hidden flex items-center pt-20 sm:pt-28 pb-10 sm:pb-16 select-none transition-colors duration-500"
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
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-amber-500/10 dark:bg-amber-500/10 bg-amber-400/15 rounded-full blur-[140px] pointer-events-none" />

      {/* Slides Container */}
      <div className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
        {activeSlides.map((slide, index) => {
          const isActive = index === currentSlide;
          const resolvedImg = getSlideImageUrl(slide);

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
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center min-h-[55vh] sm:min-h-[70vh]">
                {/* Text / Copy Column */}
                <div className="lg:col-span-7 space-y-4 sm:space-y-6 text-center lg:text-left order-2 lg:order-1">
                  {/* Brand Statement / Tagline (Hidden on first slide as requested) */}
                  {slide.tagline && index !== 0 && (
                    <div className="inline-block px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-[10px] sm:text-xs tracking-[0.25em] uppercase font-semibold">
                      {slide.tagline}
                    </div>
                  )}

                  {/* Big Editorial Title */}
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl xl:text-7xl font-serif-luxury font-black text-gold-gradient tracking-tight leading-[1.1]">
                    {slide.title}
                  </h1>

                  {/* Subtitle if present */}
                  {slide.subtitle && (
                    <p className="text-sm sm:text-lg font-serif-luxury text-amber-900/90 dark:text-amber-200/90 font-medium">
                      {slide.subtitle}
                    </p>
                  )}

                  {/* Body Description */}
                  {slide.description && (
                    <p className="text-xs sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-xl mx-auto lg:mx-0 font-light">
                      {slide.description}
                    </p>
                  )}

                  {/* CTA Action Buttons */}
                  <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start space-y-3 sm:space-y-0 sm:space-x-4">
                    <Link
                      href={slide.ctaUrl || '/shop'}
                      className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 bg-gold-gradient text-black font-extrabold text-[11px] sm:text-xs tracking-[0.2em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:shadow-[0_0_35px_rgba(212,175,55,0.6)] hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2 text-center"
                    >
                      <span className="whitespace-nowrap">{slide.ctaText || 'SHOP NOW'}</span>
                      <ArrowRight className="w-4 h-4 flex-shrink-0" />
                    </Link>

                    {slide.secondaryCtaText && slide.secondaryCtaUrl && (
                      <Link
                        href={slide.secondaryCtaUrl}
                        className="w-full sm:w-auto px-7 sm:px-8 py-3.5 sm:py-4 bg-transparent border border-amber-600/40 dark:border-amber-500/40 text-amber-900 dark:text-amber-300 font-semibold text-[11px] sm:text-xs tracking-[0.2em] uppercase rounded-sm hover:bg-amber-500/10 hover:border-amber-500 transition-all duration-300 flex items-center justify-center text-center"
                      >
                        <span className="whitespace-nowrap">{slide.secondaryCtaText}</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Hero Imagery Column */}
                <div className="lg:col-span-5 flex justify-center items-center relative order-1 lg:order-2">
                  <div className="relative w-[220px] h-[250px] sm:w-[360px] sm:h-[420px] lg:w-[450px] lg:h-[500px] group">
                    {/* Glowing Backdrop halo */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/20 via-transparent to-amber-300/10 rounded-3xl blur-2xl transform group-hover:scale-110 transition-transform duration-700 pointer-events-none" />

                    <div className="relative w-full h-full flex items-center justify-center p-2 sm:p-4 border-none bg-transparent shadow-none">
                      <Image
                        src={resolvedImg}
                        alt={slide.title}
                        fill
                        unoptimized
                        className="object-contain p-2 transition-transform duration-700 ease-out group-hover:scale-105 drop-shadow-[0_0_30px_rgba(212,175,55,0.35)]"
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
      {totalSlides > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="hidden md:flex absolute left-4 lg:left-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-white/80 dark:bg-black/60 border border-amber-500/30 text-amber-800 dark:text-amber-300 hover:text-black dark:hover:text-white hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 shadow-xl"
            aria-label="Previous Slide"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="hidden md:flex absolute right-4 lg:right-8 top-1/2 -translate-y-1/2 z-30 p-3 rounded-full bg-white/80 dark:bg-black/60 border border-amber-500/30 text-amber-800 dark:text-amber-300 hover:text-black dark:hover:text-white hover:bg-amber-500/20 hover:border-amber-400 transition-all duration-300 shadow-xl"
            aria-label="Next Slide"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Indicators / Progress Dots */}
      {totalSlides > 1 && (
        <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-2.5">
          {activeSlides.map((_, dotIdx) => (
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
      )}
    </section>
  );
}

export default HeroCarousel;
