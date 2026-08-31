import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen py-12 pt-28 sm:pt-36 transition-colors duration-500 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Breadcrumb Skeleton */}
        <div className="h-4 w-48 bg-zinc-800/60 rounded" />

        {/* 2-Column Product Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left: Gallery Skeleton */}
          <div className="space-y-4">
            <div className="w-full aspect-square bg-zinc-800/50 rounded-lg border border-zinc-800 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
            <div className="flex gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-20 h-20 bg-zinc-800/60 rounded border border-zinc-800" />
              ))}
            </div>
          </div>

          {/* Right: Info & Actions Skeleton */}
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="h-4 w-28 bg-amber-500/20 rounded" />
              <div className="h-10 w-3/4 bg-zinc-800/80 rounded" />
              <div className="h-4 w-40 bg-zinc-800/50 rounded" />
            </div>

            <div className="h-8 w-32 bg-amber-500/30 rounded" />

            <div className="space-y-2 py-4 border-y border-zinc-800">
              <div className="h-4 w-full bg-zinc-800/60 rounded" />
              <div className="h-4 w-5/6 bg-zinc-800/60 rounded" />
              <div className="h-4 w-4/6 bg-zinc-800/60 rounded" />
            </div>

            <div className="space-y-3 pt-2">
              <div className="h-12 w-full bg-amber-500/30 rounded" />
              <div className="h-12 w-full bg-zinc-800/60 rounded" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
