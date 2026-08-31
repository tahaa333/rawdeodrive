import React from 'react';

export default function BlogPostLoading() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen pt-28 sm:pt-36 pb-24 transition-colors duration-500 animate-pulse">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Back Link Skeleton */}
        <div className="h-4 w-32 bg-amber-500/20 rounded" />

        {/* Category & Title */}
        <div className="space-y-4">
          <div className="h-3 w-28 bg-amber-500/30 rounded" />
          <div className="h-12 w-full bg-zinc-800/80 rounded" />
          <div className="h-8 w-3/4 bg-zinc-800/80 rounded" />
        </div>

        {/* Author / Date Bar */}
        <div className="flex items-center space-x-4 py-4 border-y border-zinc-800">
          <div className="w-10 h-10 rounded-full bg-zinc-800" />
          <div className="space-y-1">
            <div className="h-3 w-32 bg-zinc-800/80 rounded" />
            <div className="h-3 w-24 bg-zinc-800/50 rounded" />
          </div>
        </div>

        {/* Hero Banner Image Skeleton */}
        <div className="w-full aspect-video bg-zinc-800/50 rounded-xl border border-zinc-800 relative overflow-hidden" />

        {/* Article Body Paragraph Skeletons */}
        <div className="space-y-4 pt-6">
          <div className="h-4 w-full bg-zinc-800/70 rounded" />
          <div className="h-4 w-full bg-zinc-800/70 rounded" />
          <div className="h-4 w-5/6 bg-zinc-800/70 rounded" />
          <div className="h-4 w-4/6 bg-zinc-800/70 rounded" />
        </div>
      </div>
    </div>
  );
}
