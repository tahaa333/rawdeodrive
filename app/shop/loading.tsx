import React from 'react';

export default function ShopLoading() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen py-12 pt-28 sm:pt-36 transition-colors duration-500 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Skeleton */}
        <div className="text-center space-y-4 max-w-xl mx-auto flex flex-col items-center">
          <div className="h-5 w-36 bg-amber-500/20 rounded-full" />
          <div className="h-10 w-72 bg-zinc-800/80 rounded" />
          <div className="h-4 w-96 bg-zinc-800/50 rounded" />
        </div>

        {/* Filter Bar Skeleton */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/20 p-6 rounded-md space-y-6">
          <div className="flex flex-col md:flex-row justify-between gap-4">
            <div className="h-10 w-full md:w-96 bg-zinc-800/60 rounded" />
            <div className="h-10 w-48 bg-zinc-800/60 rounded" />
          </div>
          <div className="flex gap-3 pt-4 border-t border-zinc-800">
            <div className="h-8 w-32 bg-amber-500/20 rounded" />
            <div className="h-8 w-44 bg-zinc-800/60 rounded" />
            <div className="h-8 w-44 bg-zinc-800/60 rounded" />
          </div>
        </div>

        {/* Product Cards Grid Skeleton (4 products) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto gap-3 sm:gap-6 lg:gap-8">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800/80 rounded-md p-4 space-y-4"
            >
              {/* Product Image Placeholder */}
              <div className="w-full aspect-square bg-zinc-800/50 rounded-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
              </div>
              {/* Product Tag */}
              <div className="h-3 w-20 bg-amber-500/20 rounded" />
              {/* Product Name */}
              <div className="h-5 w-3/4 bg-zinc-800/80 rounded" />
              {/* Product Price & Button */}
              <div className="flex justify-between items-center pt-2">
                <div className="h-6 w-16 bg-zinc-800/60 rounded" />
                <div className="h-8 w-24 bg-amber-500/20 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
