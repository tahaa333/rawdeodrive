'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Sun,
  Moon,
  Type,
  Palette,
  RotateCcw,
  X,
  Check,
  ZoomIn,
  Sliders,
} from 'lucide-react';
import { useTheme, ThemeColor, ThemeFont, ThemeFontSize } from '@/lib/theme/ThemeContext';

export function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const {
    mode,
    colorTheme,
    fontFamily,
    fontSize,
    setMode,
    setColorTheme,
    setFontFamily,
    setFontSize,
    toggleMode,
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

  const colorOptions: { id: ThemeColor; name: string; subtitle: string; bgClass: string; borderHex: string }[] = [
    {
      id: 'gold',
      name: 'Imperial Gold',
      subtitle: 'Classic RAWdeoDRIVE Luxury',
      bgClass: 'bg-gradient-to-tr from-[#AA771C] via-[#D4AF37] to-[#FFF6D1]',
      borderHex: '#D4AF37',
    },
    {
      id: 'pink',
      name: 'Hot Pink',
      subtitle: 'Bold Sensual Experience',
      bgClass: 'bg-gradient-to-tr from-[#BE123C] via-[#F43F5E] to-[#FFE4E6]',
      borderHex: '#F43F5E',
    },
    {
      id: 'red',
      name: 'Crimson Ruby',
      subtitle: 'Passionate Vitality',
      bgClass: 'bg-gradient-to-tr from-[#7F1D1D] via-[#DC2626] to-[#FEE2E2]',
      borderHex: '#DC2626',
    },
  ];

  const fontOptions: { id: ThemeFont; title: string; sample: string; desc: string; fontFamily: string }[] = [
    {
      id: 'default',
      title: 'Default Signature',
      sample: 'Plus Jakarta & Cormorant',
      desc: 'Balanced luxury & haute typography',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
    },
    {
      id: 'outfit',
      title: 'Simple (Outfit)',
      sample: 'Outfit Clean Geometric',
      desc: 'Modern, high-legibility minimalist',
      fontFamily: "'Outfit', sans-serif",
    },
    {
      id: 'lora',
      title: 'Editorial (Lora)',
      sample: 'Lora Literary Serif',
      desc: 'Classic editorial warmth & presence',
      fontFamily: "'Lora', serif",
    },
  ];

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans">
      {/* 1. FLOATING EXPAND TRIGGER BUTTON */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Open Accessibility & Experience Customizer"
        className={`group relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isOpen
            ? 'bg-amber-400 text-black scale-110 shadow-[0_0_25px_rgba(212,175,55,0.6)]'
            : 'bg-black/90 text-amber-400 border border-amber-500/40 backdrop-blur-md hover:scale-105 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(212,175,55,0.4)]'
        }`}
      >
        {isOpen ? (
          <X className="w-5 h-5 text-black" />
        ) : (
          <>
            <Sliders className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full animate-ping opacity-75" />
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full" />
          </>
        )}
      </button>

      {/* 2. EXPANDED ACCESSIBILITY & CUSTOMIZER PANEL */}
      {isOpen && (
        <div
          ref={menuRef}
          role="dialog"
          aria-label="Display & Accessibility Customizer"
          className="absolute bottom-16 left-0 w-[340px] sm:w-[380px] max-h-[85vh] overflow-y-auto bg-[#0C0C0F]/95 backdrop-blur-2xl border border-amber-500/30 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-5 text-white space-y-5 animate-in fade-in slide-in-from-bottom-5 duration-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-serif-luxury font-bold uppercase tracking-wider text-amber-300">
                  Sensory & Style Settings
                </h3>
                <p className="text-[10px] text-zinc-400 font-light">Custom display & accessibility options</p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                type="button"
                onClick={resetToDefaults}
                title="Reset to default luxury settings"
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

          {/* 1. DARK / LIGHT MODE SWITCH */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Display Theme</span>
              <span className="text-amber-400 font-normal capitalize">{mode} Mode</span>
            </label>
            <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              <button
                type="button"
                onClick={() => setMode('dark')}
                className={`py-2 px-3 rounded-md text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                  mode === 'dark'
                    ? 'bg-amber-950/70 border border-amber-500/50 text-amber-300 shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark Obsidian</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('light')}
                className={`py-2 px-3 rounded-md text-xs font-medium flex items-center justify-center space-x-2 transition-all ${
                  mode === 'light'
                    ? 'bg-amber-100 border border-amber-400 text-amber-950 shadow-md font-bold'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light Ivory</span>
              </button>
            </div>
          </div>

          {/* 2. THREE COLOR THEMES */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Aesthetic Accent Palette</span>
              <span className="text-amber-400 font-normal">3 Colors</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {colorOptions.map((c) => {
                const isSelected = colorTheme === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColorTheme(c.id)}
                    className={`p-2.5 rounded-lg border text-left transition-all relative flex flex-col items-center justify-center space-y-1.5 ${
                      isSelected
                        ? 'bg-zinc-900/90 border-amber-400 shadow-[0_0_15px_rgba(212,175,55,0.2)]'
                        : 'bg-zinc-950/70 border-zinc-800/80 hover:border-zinc-700'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full shadow-inner ${c.bgClass} flex items-center justify-center`}>
                      {isSelected && <Check className="w-3.5 h-3.5 text-black drop-shadow" />}
                    </div>
                    <span className="text-[10px] font-semibold text-center text-zinc-200 line-clamp-1">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. THREE FONT OPTIONS */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Primary Website Typography</span>
              <span className="text-amber-400 font-normal">Google Fonts</span>
            </label>
            <div className="space-y-1.5">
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
                        {isSelected && <span className="text-[9px] px-1.5 py-0.2 bg-amber-400 text-black font-bold rounded">ACTIVE</span>}
                      </div>
                      <p className="text-[10px] text-zinc-400 font-sans">{f.desc}</p>
                    </div>
                    <span className="text-sm font-serif-luxury text-amber-400">Aa</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. TEXT SCALING / ACCESSIBILITY ZOOM */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold flex items-center justify-between">
              <span>Reading Size (Scaling)</span>
              <span className="text-amber-400 font-normal uppercase">{fontSize}</span>
            </label>
            <div className="grid grid-cols-3 gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              {(['normal', 'large', 'xlarge'] as ThemeFontSize[]).map((size) => {
                const isSelected = fontSize === size;
                const labels: Record<ThemeFontSize, string> = {
                  normal: '100% Std',
                  large: '110% Large',
                  xlarge: '120% Comfort',
                };
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFontSize(size)}
                    className={`py-1.5 px-2 rounded text-[11px] font-medium transition-all ${
                      isSelected
                        ? 'bg-amber-400 text-black font-bold shadow'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {labels[size]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Note */}
          <p className="text-[9px] text-zinc-500 text-center pt-1 border-t border-zinc-800/80 leading-relaxed">
            Preferences are securely remembered for future visits on this device.
          </p>
        </div>
      )}
    </div>
  );
}
