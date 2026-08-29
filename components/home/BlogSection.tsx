'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight, Calendar, Clock, BookOpen } from 'lucide-react';

export interface BlogItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  heroBanner: string;
  category: string;
  authorName: string;
  readTimeMinutes: number;
  publishedAt: string;
}

interface BlogSectionProps {
  blogs?: BlogItem[];
}

export default function BlogSection({ blogs = [] }: BlogSectionProps) {
  // Only display up to 4 articles on the homepage
  const displayedBlogs = blogs.slice(0, 4);

  if (displayedBlogs.length === 0) {
    return null;
  }

  return (
    <section className="relative py-14 sm:py-20 lg:py-24 border-t border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30 transition-colors duration-500 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-amber-500/5 dark:bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center space-y-3 sm:space-y-4 mb-10 sm:mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>The RAWdeoDRIVE™ Journal</span>
          </div>

          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-zinc-900 dark:text-white tracking-tight">
            Botanical Science & Sensory Living
          </h2>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            Curated editorials on adaptogenic biochemistry, high-vibration morning rituals, and the art of feeling faaabulous in your own body.
          </p>
        </div>

        {/* 4-Post Grid with Adaptive Centering */}
        <div
          className={
            displayedBlogs.length === 1
              ? 'flex justify-center max-w-sm sm:max-w-md mx-auto'
              : displayedBlogs.length === 2
              ? 'grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-6 sm:gap-8'
              : displayedBlogs.length === 3
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-6 sm:gap-8'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8'
          }
        >
          {displayedBlogs.map((blog) => {
            const formattedDate = new Date(blog.publishedAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <article
                key={blog.id}
                className="group flex flex-col bg-white/70 dark:bg-[#09090C]/80 backdrop-blur border border-zinc-200/80 dark:border-amber-500/20 rounded-lg overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] hover:border-amber-500/60 dark:hover:border-amber-400/60 transition-all duration-300 hover:-translate-y-1.5"
              >
                {/* Hero Banner Thumbnail */}
                <Link
                  href={`/blog/${blog.slug}`}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950 block"
                >
                  <Image
                    src={blog.heroBanner || '/assets/images/s3x-hero.jpg'}
                    alt={blog.title}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

                  {/* Category Badge */}
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/80 dark:bg-black/90 backdrop-blur border border-amber-500/40 text-amber-300 text-[10px] uppercase font-bold tracking-wider rounded">
                    {blog.category}
                  </span>
                </Link>

                {/* Content Box */}
                <div className="p-5 sm:p-6 flex flex-col flex-grow justify-between space-y-4">
                  <div className="space-y-2.5">
                    {/* Metadata Header */}
                    <div className="flex items-center space-x-3 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-3 h-3 text-amber-500" />
                        <span>{formattedDate}</span>
                      </div>
                      <span>•</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-amber-500" />
                        <span>{blog.readTimeMinutes || 4} min read</span>
                      </div>
                    </div>

                    {/* Headline */}
                    <h3 className="font-serif-luxury text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2 leading-snug">
                      <Link href={`/blog/${blog.slug}`}>
                        {blog.title}
                      </Link>
                    </h3>

                    {/* Excerpt */}
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light line-clamp-2 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>

                  {/* Read Link */}
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                    <Link
                      href={`/blog/${blog.slug}`}
                      className="inline-flex items-center space-x-1.5 text-xs uppercase font-extrabold tracking-wider text-amber-700 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors"
                    >
                      <span>Read Full Article</span>
                      <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* View All Blogs CTA */}
        <div className="mt-12 sm:mt-16 text-center">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center space-x-2.5 px-8 sm:px-10 py-3.5 sm:py-4 bg-transparent border-2 border-amber-600/60 dark:border-amber-400/50 hover:bg-gold-gradient hover:text-black hover:border-transparent text-amber-900 dark:text-amber-300 font-extrabold text-[11px] sm:text-xs tracking-[0.2em] uppercase rounded-sm transition-all duration-300 shadow-[0_0_20px_rgba(212,175,55,0.15)] hover:shadow-[0_0_30px_rgba(212,175,55,0.4)]"
          >
            <BookOpen className="w-4 h-4 flex-shrink-0" />
            <span className="whitespace-nowrap">EXPLORE THE COMPLETE JOURNAL</span>
            <ArrowRight className="w-4 h-4 flex-shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  );
}
