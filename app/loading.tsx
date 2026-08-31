import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="fixed inset-0 z-[9999] bg-[#050505]/80 backdrop-blur-md flex flex-col items-center justify-center pointer-events-none transition-all duration-300">
      <div className="relative flex flex-col items-center space-y-4">
        {/* Glowing luxury pulse ring */}
        <div className="relative w-16 h-16 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 animate-ping" />
          <div className="w-12 h-12 rounded-full border border-[#D4AF37] border-t-transparent animate-spin shadow-[0_0_15px_rgba(212,175,55,0.4)]" />
          <div className="absolute w-2 h-2 rounded-full bg-[#D4AF37]" />
        </div>

        <div className="text-center space-y-1">
          <span className="text-xs uppercase tracking-[0.3em] font-serif-luxury font-bold text-gold-gradient block animate-pulse">
            RAWdeoDRIVE™
          </span>
          <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-mono block">
            The Art of Health
          </span>
        </div>
      </div>
    </div>
  );
}
