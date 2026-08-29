'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  Sparkles,
  Type,
  RotateCcw,
  X,
  Check,
  ZoomIn,
  ZoomOut,
  Sliders,
  SlidersHorizontal,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme, ThemeMode, ThemeFont, ThemeFontSize } from '@/lib/theme/ThemeContext';

export function AccessibilityMenu() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    mode,
    setMode,
    fontFamily,
    fontSize,
    setFontFamily,
    setFontSize,
    resetToDefaults,
  } = useTheme();

  // Hide completely on all admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isOpen &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const fontOptions: { id: ThemeFont; title: string; sample: string; desc: string; fontFamily: string }[] = [
    {
      id: 'default',
      title: 'Signature Luxury',
      sample: 'Plus Jakarta & Cormorant',
      desc: 'RAWdeoDRIVE™ Haute Couture blend',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    },
    {
      id: 'lora',
      title: 'Editorial (Lora)',
      sample: 'Lora Literary Serif',
      desc: 'Warm editorial nuance & elegance',
      fontFamily: "'Lora', serif",
    },
    {
      id: 'outfit',
      title: 'Simple (Outfit)',
      sample: 'Outfit Clean Geometric',
      desc: 'Modern, high-legibility minimalist',
      fontFamily: "'Outfit', sans-serif",
    },
    {
      id: 'playfair',
      title: 'Opulent (Playfair Display)',
      sample: 'Playfair Display Editorial',
      desc: 'Classic Vogue & high-fashion grandeur',
      fontFamily: "'Playfair Display', serif",
    },
    {
      id: 'montserrat',
      title: 'Architectural (Montserrat)',
      sample: 'Montserrat Modern Sans',
      desc: 'Bold structural clean geometry',
      fontFamily: "'Montserrat', sans-serif",
    },
    {
      id: 'syne',
      title: 'Avant-Garde (Syne)',
      sample: 'Syne Contemporary Art',
      desc: 'Cutting-edge artistic expression',
      fontFamily: "'Syne', sans-serif",
    },
  ];

  const sizeOptions: { id: ThemeFontSize; label: string; scale: string }[] = [
    { id: 'small', label: 'Compact', scale: '92%' },
    { id: 'normal', label: 'Default', scale: '100%' },
    { id: 'large', label: 'Enlarge', scale: '108%' },
    { id: 'xlarge', label: 'Maximum', scale: '116%' },
  ];

  return (
    <>
      {/* 1. FLOATING LUXURY TRIGGER BUTTON */}
      <div className="fixed bottom-6 left-6 z-[90] select-none">
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open Typography & Display Settings"
          aria-expanded={isOpen}
          className="w-12 h-12 rounded-full bg-amber-400 text-black font-bold flex items-center justify-center shadow-[0_0_25px_rgba(212,175,55,0.4)] hover:shadow-[0_0_35px_rgba(212,175,55,0.7)] hover:scale-110 active:scale-95 transition-all duration-300 group cursor-pointer"
        >
          {isOpen ? (
            <X className="w-5 h-5 text-black" />
          ) : (
            <SlidersHorizontal className="w-5 h-5 transition-transform duration-500 group-hover:rotate-90" />
          )}
        </button>
      </div>

      {/* 2. EXPANDED ACCESSIBILITY & FONT CUSTOMIZER MODAL OVERLAY */}
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-start p-4 sm:p-6 lg:p-8 select-none">
          {/* Backdrop Blur Overlay */}
          <div
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998] animate-in fade-in duration-200"
            aria-hidden="true"
          />

          {/* Modal Dialog Card */}
          <div
            ref={menuRef}
            role="dialog"
            aria-label="Display & Typography Customizer"
            className="relative z-[9999] w-full max-w-[390px] max-h-[82vh] bg-white dark:bg-[#0C0C0F] border-2 border-[#D4AF37]/50 dark:border-amber-500/40 rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.6)] dark:shadow-[0_25px_80px_rgba(0,0,0,0.95)] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200 text-zinc-900 dark:text-white"
          >
            {/* Sticky Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/95 dark:bg-zinc-950/95 backdrop-blur-md flex-shrink-0">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 rounded-md bg-amber-100 dark:bg-amber-950/60 border border-amber-500/40 text-amber-700 dark:text-amber-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-xs font-serif-luxury font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Theme & Reading Controls
                  </h3>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-light">Tailor your aesthetic luxury experience</p>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  type="button"
                  onClick={resetToDefaults}
                  title="Reset to default luxury typography"
                  className="p-1.5 rounded text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Reset to default settings"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded text-zinc-500 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
                  aria-label="Close menu"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-5 overflow-y-auto space-y-5 flex-1 overscroll-contain">
              {/* THEME MODE SELECTOR (DARK VS LIGHT) */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 font-bold flex items-center justify-between">
                  <span>Color Atmosphere</span>
                  <span className="text-amber-700 dark:text-amber-400 font-normal uppercase">{mode} Mode</span>
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-100 dark:bg-zinc-950 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setMode('dark')}
                    className={`py-2 px-3 rounded flex items-center justify-center space-x-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                      mode === 'dark'
                        ? 'bg-amber-400 text-black font-bold shadow'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Luxury Dark</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('light')}
                    className={`py-2 px-3 rounded flex items-center justify-center space-x-2 text-xs font-semibold uppercase tracking-wider transition-all ${
                      mode === 'light'
                        ? 'bg-amber-400 text-black font-bold shadow'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Imperial Light</span>
                  </button>
                </div>
              </div>

              {/* 6 CURATED LUXURY FONTS */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 font-bold flex items-center justify-between">
                  <span>Primary Brand Typography</span>
                  <span className="text-amber-700 dark:text-amber-400 font-normal">6 Curated Fonts</span>
                </label>
                <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                  {fontOptions.map((f) => {
                    const isSelected = fontFamily === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFontFamily(f.id)}
                        style={{ fontFamily: f.fontFamily }}
                        className={`w-full p-2.5 rounded-lg border text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-amber-100 dark:bg-amber-950/40 border-amber-500 dark:border-amber-400 text-amber-900 dark:text-amber-300 shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                            : 'bg-zinc-50 dark:bg-zinc-950/70 border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-300 hover:border-amber-400'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-bold flex items-center space-x-2">
                            <span>{f.title}</span>
                            {isSelected && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-amber-400 text-black font-bold rounded">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 font-sans">{f.desc}</p>
                        </div>
                        <span className="text-sm font-serif-luxury text-amber-700 dark:text-amber-400">Aa</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TEXT SCALING / REDUCTION & ENLARGEMENT */}
              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 font-bold flex items-center justify-between">
                  <span>Reading Scale (Reduce / Enlarge)</span>
                  <span className="text-amber-700 dark:text-amber-400 font-normal uppercase">{fontSize}</span>
                </label>
                <div className="grid grid-cols-4 gap-1.5 bg-zinc-100 dark:bg-zinc-950 p-1 rounded-lg border border-zinc-200 dark:border-zinc-800">
                  {sizeOptions.map((opt) => {
                    const isSelected = fontSize === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFontSize(opt.id)}
                        className={`py-1.5 px-1 rounded text-center transition-all ${
                          isSelected
                            ? 'bg-amber-400 text-black font-bold shadow'
                            : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                        }`}
                      >
                        <span className="block text-[10px] font-semibold">{opt.label}</span>
                        <span className="block text-[9px] opacity-75">{opt.scale}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Note */}
              <p className="text-[9px] text-zinc-500 text-center pt-2 border-t border-zinc-200 dark:border-zinc-800/80 leading-relaxed">
                Atmosphere & typography selections are saved automatically to your device.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
