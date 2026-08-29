'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Sparkles, Calendar, Clock, ArrowRight, Filter, BookOpen } from 'lucide-react';

interface BlogArchiveClientProps {
  initialBlogs: any[];
}

export default function BlogArchiveClient({ initialBlogs = [] }: BlogArchiveClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = [
    'All',
    'Botanical Science',
    'Sensory Rituals',
    'Product Formulations',
    'Health Culture',
  ];

  const filteredBlogs = useMemo(() => {
    return initialBlogs.filter((blog) => {
      // Category filter
      if (selectedCategory !== 'All' && blog.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = blog.title?.toLowerCase().includes(q);
        const matchesExcerpt = blog.excerpt?.toLowerCase().includes(q);
        const matchesContent = blog.content?.toLowerCase().includes(q);
        const matchesCategory = blog.category?.toLowerCase().includes(q);
        const matchesAuthor = blog.authorName?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesExcerpt && !matchesContent && !matchesCategory && !matchesAuthor) {
          return false;
        }
      }

      return true;
    });
  }, [initialBlogs, selectedCategory, searchQuery]);

  // If no search query and 'All' category, highlight the first featured article prominently
  const showFeaturedHero = selectedCategory === 'All' && !searchQuery.trim() && filteredBlogs.length > 0;
  const heroArticle = showFeaturedHero ? filteredBlogs[0] : null;
  const gridArticles = showFeaturedHero ? filteredBlogs.slice(1) : filteredBlogs;

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen pt-28 sm:pt-36 pb-20 sm:pb-28 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <div className="text-center space-y-4 mb-12 sm:mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>The Editorial Archive</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            THE RAWdeoDRIVE™ JOURNAL
          </h1>

          <p className="text-xs sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            Creative health culture, botanical phytochemistry, and sensory rituals engineered for peak presence, endurance, and everyday euphoria.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="mb-10 sm:mb-14 space-y-6">
          {/* Search Box */}
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search botanical insights, adaptogens, rituals..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-[#09090C] border border-zinc-300 dark:border-amber-500/20 rounded-full text-xs sm:text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none focus:border-amber-500 shadow-sm transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-amber-500 uppercase tracking-widest font-mono"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {categories.map((cat) => {
              const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                    isSelected
                      ? 'bg-gold-gradient text-black font-extrabold shadow-[0_0_20px_rgba(212,175,55,0.4)] scale-105'
                      : 'bg-white/80 dark:bg-zinc-900/80 text-zinc-700 dark:text-zinc-400 hover:text-amber-500 dark:hover:text-amber-400 border border-zinc-200 dark:border-zinc-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Editorial Hero (Visible on Default Unfiltered State) */}
        {heroArticle && (
          <div className="mb-12 sm:mb-16">
            <div className="group relative bg-white/70 dark:bg-[#09090C]/90 border border-[#D4AF37]/35 dark:border-amber-500/25 rounded-xl overflow-hidden shadow-2xl hover:border-amber-500/60 transition-all duration-500">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                {/* Hero Visual */}
                <Link
                  href={`/blog/${heroArticle.slug}`}
                  className="lg:col-span-7 relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-zinc-950 block"
                >
                  <Image
                    src={heroArticle.heroBanner || '/assets/images/s3x-hero.jpg'}
                    alt={heroArticle.title}
                    fill
                    unoptimized
                    priority
                    className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                  <span className="absolute top-4 left-4 px-3 py-1 bg-black/80 backdrop-blur border border-amber-400/50 text-amber-300 text-xs font-extrabold uppercase tracking-widest rounded">
                    Featured Editorial
                  </span>
                </Link>

                {/* Hero Content */}
                <div className="lg:col-span-5 p-6 lg:p-10 space-y-4 sm:space-y-6">
                  <div className="flex items-center space-x-3 text-xs text-amber-600 dark:text-amber-400 font-mono">
                    <span>{heroArticle.category}</span>
                    <span>•</span>
                    <div className="flex items-center space-x-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{heroArticle.readTimeMinutes || 5} min read</span>
                    </div>
                  </div>

                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-serif-luxury font-black text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors leading-tight">
                    <Link href={`/blog/${heroArticle.slug}`}>
                      {heroArticle.title}
                    </Link>
                  </h2>

                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed font-light line-clamp-3">
                    {heroArticle.excerpt}
                  </p>

                  <div className="pt-2 flex items-center justify-between">
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      By <span className="font-semibold text-zinc-800 dark:text-zinc-200">{heroArticle.authorName}</span>
                    </div>

                    <Link
                      href={`/blog/${heroArticle.slug}`}
                      className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded shadow-md hover:brightness-110 transition-all"
                    >
                      <span>Read Story</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results Counter */}
        <div className="mb-6 flex justify-between items-center text-xs text-zinc-500 font-mono">
          <span>SHOWING {filteredBlogs.length} EDITORIALS</span>
          {selectedCategory !== 'All' && <span>FILTER: {selectedCategory.toUpperCase()}</span>}
        </div>

        {/* Articles Grid (Max 4-column responsive) */}
        {filteredBlogs.length === 0 ? (
          <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-16 text-center space-y-4 shadow-sm">
            <Filter className="w-8 h-8 text-zinc-400 dark:text-zinc-600 mx-auto" />
            <h3 className="font-serif-luxury text-lg text-zinc-800 dark:text-zinc-300">No Journal Articles Found</h3>
            <p className="text-xs text-zinc-500">No editorials match your keyword or category selection.</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-6 py-2.5 bg-amber-50 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-400 text-xs uppercase tracking-wider rounded hover:bg-amber-500 hover:text-white transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className={
              gridArticles.length === 1
                ? 'flex justify-center max-w-sm sm:max-w-md mx-auto'
                : gridArticles.length === 2
                ? 'grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-6 sm:gap-8'
                : gridArticles.length === 3
                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-6 sm:gap-8'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8'
            }
          >
            {gridArticles.map((blog) => {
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
        )}
      </div>
    </div>
  );
}
