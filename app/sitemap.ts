import { MetadataRoute } from 'next';
import mockStore from '@/lib/db/mockStore';

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com';
  const now = new Date();

  // Static routes
  const staticRoutes = [
    '',
    '/about',
    '/shop',
    '/catalogue',
    '/track-order',
    '/contact',
    '/lab-reports',
    '/documents',
    '/privacy-policy',
    '/terms',
    '/refund-policy',
    '/shipping-policy',
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Dynamic Product routes
  const productRoutes = mockStore.products.map((product) => ({
    url: `${siteUrl}/products/${product.slug}`,
    lastModified: now,
    changeFrequency: 'daily' as const,
    priority: 0.9,
  }));

  return [...staticRoutes, ...productRoutes];
}
