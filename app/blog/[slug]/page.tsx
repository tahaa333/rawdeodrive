import React from 'react';
import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Share2,
  Bookmark,
  Check,
  Coffee,
  ShieldCheck,
} from 'lucide-react';
import BlogService from '@/lib/services/BlogService';
import BlogShareBar from '@/components/blog/BlogShareBar';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface BlogPostPageProps {
  params: {
    slug: string;
  };
}

// Generate dynamic metadata for search engines
export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const post = await BlogService.getBlogBySlug(params.slug, { publishedOnly: true });

  if (!post) {
    return {
      title: 'Article Not Found | RAWdeoDRIVE™ Journal',
      description: 'The requested journal editorial could not be found.',
    };
  }

  const title = post.metaTitle || `${post.title} | RAWdeoDRIVE™ Journal`;
  const description = post.metaDescription || post.excerpt || '';
  const url = post.canonicalUrl || `https://rawdeodrive.com/blog/${post.slug}`;
  const ogImage = post.ogImage || post.heroBanner || '/assets/images/s3x-hero.jpg';

  const formattedKeywords = post.metaKeywords
    ? post.metaKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
        .join(', ')
    : undefined;

  return {
    title,
    description,
    keywords: formattedKeywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'RAWdeoDRIVE™',
      type: 'article',
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    other: {
      ...(formattedKeywords
        ? {
            keywords: formattedKeywords,
            'article:tag': formattedKeywords,
            'news_keywords': formattedKeywords,
          }
        : {}),
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await BlogService.getBlogBySlug(params.slug, { publishedOnly: true });

  if (!post) {
    notFound();
  }

  // Fetch 3 related published articles
  const allBlogs = await BlogService.getPublishedBlogs({ limit: 4 });
  const relatedBlogs = allBlogs.filter((b) => b.slug !== post.slug).slice(0, 3);

  const formattedDate = new Date(post.publishedAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const schemaKeywords = post.metaKeywords
    ? post.metaKeywords
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean)
        .join(', ')
    : undefined;

  // Schema.org Article / BlogPosting Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': post.canonicalUrl || `https://rawdeodrive.com/blog/${post.slug}`,
    },
    headline: post.title,
    description: post.excerpt,
    articleSection: post.category || 'Editorial',
    keywords: schemaKeywords || undefined,
    image: [post.heroBanner || 'https://rawdeodrive.com/assets/images/s3x-hero.jpg'],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt || post.publishedAt,
    author: {
      '@type': 'Person',
      name: post.authorName || 'RAWdeoDRIVE™ Editorial',
    },
    publisher: {
      '@type': 'Organization',
      name: 'RAWdeoDRIVE™',
      logo: {
        '@type': 'ImageObject',
        url: 'https://rawdeodrive.com/assets/images/goldlogo.png',
      },
    },
  };

  return (
    <>
      {/* Schema.org Structured Data for Google Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white min-h-screen pt-28 sm:pt-36 pb-24 transition-colors duration-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumbs & Back link */}
          <div className="flex items-center justify-between mb-8 text-xs text-zinc-500 font-mono">
            <Link
              href="/blog"
              className="inline-flex items-center space-x-1.5 text-amber-700 dark:text-amber-400 hover:text-amber-500 uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to The Journal</span>
            </Link>

            <span className="hidden sm:inline-block uppercase tracking-widest text-[10px] text-zinc-400">
              {post.category}
            </span>
          </div>

          {/* Article Header */}
          <header className="space-y-6 text-center sm:text-left mb-10 sm:mb-12">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.25em] uppercase font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{post.category}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              {post.title}
            </h1>

            {/* Subtitle / Excerpt Lead */}
            <p className="text-sm sm:text-lg text-zinc-700 dark:text-zinc-300 font-light leading-relaxed">
              {post.excerpt}
            </p>

            {/* Author and Metadata Bar */}
            <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center space-x-3">
                <div className="relative w-10 h-10 rounded-full overflow-hidden bg-zinc-900 border border-amber-500/40 flex-shrink-0">
                  <Image
                    src={post.authorAvatar || '/assets/images/goldlogo.png'}
                    alt={post.authorName}
                    fill
                    className="object-contain p-1"
                  />
                </div>
                <div>
                  <div className="font-bold text-zinc-900 dark:text-white">
                    {post.authorName}
                  </div>
                  <div className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                    RAWdeoDRIVE™ Editorial Staff
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 font-mono text-[11px]">
                <div className="flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-500" />
                  <span>{formattedDate}</span>
                </div>
                <span>•</span>
                <div className="flex items-center space-x-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span>{post.readTimeMinutes} min read</span>
                </div>
              </div>
            </div>
          </header>

          {/* Hero Banner Image */}
          <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-zinc-950 border border-amber-500/20 shadow-2xl mb-12 sm:mb-16">
            <Image
              src={post.heroBanner || '/assets/images/s3x-hero.jpg'}
              alt={post.title}
              fill
              priority
              unoptimized
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
          </div>

          {/* Main Article Body Content */}
          <div className="prose prose-zinc dark:prose-invert max-w-none space-y-6 text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-300 font-light">
            {post.content.split('\n\n').map((paragraph: string, idx: number) => {
              // Heading 3
              if (paragraph.startsWith('### ')) {
                return (
                  <h3
                    key={idx}
                    className="text-xl sm:text-2xl font-serif-luxury font-bold text-zinc-900 dark:text-white pt-6 pb-2 border-b border-amber-500/20"
                  >
                    {paragraph.replace('### ', '')}
                  </h3>
                );
              }

              // Heading 4
              if (paragraph.startsWith('#### ')) {
                return (
                  <h4
                    key={idx}
                    className="text-lg font-serif-luxury font-bold text-amber-600 dark:text-amber-400 pt-4"
                  >
                    {paragraph.replace('#### ', '')}
                  </h4>
                );
              }

              // Blockquote Callout
              if (paragraph.startsWith('> ')) {
                return (
                  <blockquote
                    key={idx}
                    className="my-6 p-6 bg-amber-500/5 dark:bg-zinc-900/60 border-l-4 border-amber-500 rounded-r-lg font-serif-luxury text-base sm:text-lg italic text-zinc-900 dark:text-amber-200"
                  >
                    {paragraph.replace(/^>\s*/gm, '')}
                  </blockquote>
                );
              }

              // Divider
              if (paragraph.trim() === '---') {
                return (
                  <hr
                    key={idx}
                    className="my-8 border-zinc-200 dark:border-zinc-800"
                  />
                );
              }

              // Bullet list
              if (paragraph.includes('* ') || paragraph.includes('1. ')) {
                const lines = paragraph.split('\n');
                return (
                  <ul key={idx} className="space-y-2 my-4 pl-5 list-disc text-zinc-700 dark:text-zinc-300">
                    {lines.map((line, lIdx) => (
                      <li key={lIdx} className="leading-relaxed">
                        {line.replace(/^(\*|\d+\.)\s*/, '')}
                      </li>
                    ))}
                  </ul>
                );
              }

              // Standard Paragraph
              return (
                <p key={idx} className="leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Interactive Social Share Bar */}
          <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800">
            <BlogShareBar
              title={post.title}
              url={post.canonicalUrl || `https://rawdeodrive.com/blog/${post.slug}`}
            />
          </div>

          {/* Embedded Formulation Callout Card */}
          <div className="mt-14 p-8 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent border border-amber-500/30 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center space-x-1.5 text-xs text-amber-600 dark:text-amber-400 font-bold uppercase tracking-widest font-mono">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Featured Formulation</span>
              </div>
              <h4 className="text-xl font-serif-luxury font-bold text-zinc-900 dark:text-white">
                Experience The Ritual Firsthand
              </h4>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md font-light">
                Handcrafted, 100% caffeine-free instant botanical Cophee and cold-pressed facial lipid elixirs.
              </p>
            </div>

            <Link
              href="/shop"
              className="px-6 py-3 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-widest rounded shadow-md hover:brightness-110 flex-shrink-0 flex items-center space-x-2"
            >
              <span>Explore Formulations</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Related Articles Section */}
          {relatedBlogs.length > 0 && (
            <div className="mt-20 pt-12 border-t border-zinc-200 dark:border-zinc-800 space-y-8">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-luxury text-xl sm:text-2xl font-bold text-zinc-900 dark:text-white">
                  More From The Journal
                </h3>
                <Link
                  href="/blog"
                  className="text-xs uppercase tracking-wider font-extrabold text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center space-x-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {relatedBlogs.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}`}
                    className="group bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 rounded-lg overflow-hidden flex flex-col transition-all duration-300"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-950">
                      <Image
                        src={rel.heroBanner || '/assets/images/s3x-hero.jpg'}
                        alt={rel.title}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 flex flex-col justify-between flex-grow space-y-2">
                      <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase font-mono font-bold">
                        {rel.category}
                      </span>
                      <h4 className="text-xs font-serif-luxury font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors line-clamp-2">
                        {rel.title}
                      </h4>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        {rel.readTimeMinutes} min read
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </>
  );
}
