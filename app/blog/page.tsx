import React from 'react';
import { Metadata } from 'next';
import BlogService from '@/lib/services/BlogService';
import BlogArchiveClient from '@/components/blog/BlogArchiveClient';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'The Journal | RAWdeoDRIVE™ Botanical Insights, Adaptogens & Sensory Living',
  description: 'Explore the editorial archive of RAWdeoDRIVE: in-depth articles on caffeine-free adaptogenic Cophee, high-vibration sensory rituals, and botanical lipid skincare.',
  keywords: [
    'RAWdeoDRIVE Journal',
    'botanical science',
    'adaptogenic coffee benefits',
    'caffeine free elixirs',
    'morning sanctuary rituals',
    'clean skincare lipids',
    'S3X cophee updates',
  ],
  openGraph: {
    title: 'The Journal | RAWdeoDRIVE™ Luxury Wellness & Botanical Science',
    description: 'Explore the editorial archive of RAWdeoDRIVE: in-depth articles on caffeine-free adaptogens and sensual presence.',
    url: 'https://rawdeodrive.com/blog',
    siteName: 'RAWdeoDRIVE™',
    images: [
      {
        url: '/assets/images/s3x-hero.jpg',
        width: 1200,
        height: 630,
        alt: 'RAWdeoDRIVE Journal Editorial Archive',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Journal | RAWdeoDRIVE™',
    description: 'Explore the editorial archive of RAWdeoDRIVE: in-depth articles on caffeine-free adaptogens and sensory rituals.',
    images: ['/assets/images/s3x-hero.jpg'],
  },
};

export default async function BlogPage() {
  const blogs = await BlogService.getPublishedBlogs();

  return <BlogArchiveClient initialBlogs={blogs} />;
}
