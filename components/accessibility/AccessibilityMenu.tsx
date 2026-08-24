'use client';

import React, { useState, useEffect, useRef } from 'react';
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
} from 'lucide-react';
import { useTheme, ThemeFont, ThemeFontSize } from '@/lib/theme/ThemeContext';

export function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    fontFamily,
    fontSize,
    setFontFamily,
    setFontSize,
    resetToDefaults,
  } = useTheme();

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
    { id: 'small', label: 'Compact', scale: '90%' },
    { id: 'normal', label: 'Default', scale: '100%' },
    { id: 'large', label: 'Large', scale: '110%' },
    { id: 'xlarge', label: 'Comfort', scale: '120%' },
  ];

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans">
      {/* 1. LIQUID GLASS FLOATING TRIGGER BUTTON (No borders, no dots) */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Display & Font Accessibility Customizer"
        className={`group relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(0,0,0,0.6)] focus:outline-none ${
          isOpen
            ? 'bg-amber-400 text-black scale-110 shadow-[0_0_30px_rgba(212,175,55,0.7)]'
            : 'bg-white/10 hover:bg-white/20 text-amber-300 hover:text-amber-200 hover:scale-110 shadow-[0_4px_20px_rgba(0,0,0,0.5)]'
        }`}
        style={{
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
        }}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-black" />
        ) : (
          <SlidersHorizontal className="w-5 h-5 transition-transform duration-500 group-hover:rotate-90" />
        )}
      </button>

      {/* 2. EXPANDED ACCESSIBILITY & FONT CUSTOMIZER PANEL */}
      {isOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-label="Display & Typography Customizer"
          className="absolute bottom-16 left-0 w-[340px] sm:w-[380px] max-h-[85vh] overflow-y-auto bg-[#0C0C0F]/95 backdrop-blur-2xl border border-amber-500/30 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.9)] p-5 text-white space-y-5 animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-serif-luxury font-bold uppercase tracking-wider text-amber-300">
                  Typography & Reading Mode
                </h3>
                <p className="text-[10px] text-zinc-400 font-light">Tailor your aesthetic reading experience</p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={resetToDefaults}
                title="Reset to default luxury typography"
                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                aria-label="Reset to default settings"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                aria-label="Close menu"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 6 CURATED LUXURY FONTS */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Primary Brand Typography</span>
              <span className="text-amber-400 font-normal">6 Curated Fonts</span>
            </label>
            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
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
                        ? 'bg-amber-950/40 border-amber-400 text-amber-300 shadow-[0_0_15px_rgba(212,175,55,0.15)]'
                        : 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:border-zinc-700'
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
                      <p className="text-[10px] text-zinc-400 font-sans">{f.desc}</p>
                    </div>
                    <span className="text-sm font-serif-luxury text-amber-400">Aa</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* TEXT SCALING / REDUCTION & ENLARGEMENT */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Reading Scale (Reduce / Enlarge)</span>
              <span className="text-amber-400 font-normal uppercase">{fontSize}</span>
            </label>
            <div className="grid grid-cols-4 gap-1.5 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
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
                        : 'text-zinc-400 hover:text-white'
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
          <p className="text-[9px] text-zinc-500 text-center pt-1 border-t border-zinc-800/80 leading-relaxed">
            Typography selections are saved automatically to your device.
          </p>
        </div>
      )}
    </div>
  );
}
