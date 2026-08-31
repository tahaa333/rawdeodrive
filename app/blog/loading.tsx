import React from 'react';

export default function BlogArchiveLoading() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen py-12 pt-28 sm:pt-36 transition-colors duration-500 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Skeleton */}
        <div className="text-center space-y-4 max-w-2xl mx-auto flex flex-col items-center">
          <div className="h-5 w-32 bg-amber-500/20 rounded-full" />
          <div className="h-10 w-80 bg-zinc-800/80 rounded" />
          <div className="h-4 w-96 bg-zinc-800/50 rounded" />
        </div>

        {/* Featured Hero Article Skeleton */}
        <div className="w-full aspect-[21/9] bg-zinc-800/50 rounded-xl border border-zinc-800 relative overflow-hidden" />

        {/* Article Cards Grid Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 space-y-4"
            >
              <div className="w-full aspect-video bg-zinc-800/60 rounded" />
              <div className="h-3 w-24 bg-amber-500/20 rounded" />
              <div className="h-6 w-3/4 bg-zinc-800/80 rounded" />
              <div className="h-4 w-full bg-zinc-800/50 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
