import React from 'react';
import { Metadata } from 'next';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import ShopClient from '@/components/shop/ShopClient';
import dataCache from '@/lib/cache/dataCache';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Shop All Formulations | RAWdeoDRIVE™ Luxury Apothecary',
  description: 'Explore the full collection of RAWdeoDRIVE™ artisanal caffeine-free Cophee blends, adaptogenic sensory elixirs, and cold-pressed botanical skincare oils.',
  alternates: {
    canonical: 'https://rawdeodrive.com/shop',
  },
  openGraph: {
    title: 'Shop All Formulations | RAWdeoDRIVE™ Luxury Apothecary',
    description: 'Explore the full collection of RAWdeoDRIVE™ artisanal caffeine-free Cophee blends and botanical skincare oils.',
    url: 'https://rawdeodrive.com/shop',
    siteName: 'RAWdeoDRIVE™',
    images: [
      {
        url: 'https://rawdeodrive.com/assets/images/s3x-cophee.png',
        width: 1200,
        height: 630,
        alt: 'RAWdeoDRIVE Luxury Formulations',
      },
    ],
  },
};

// Resolve primary image helper
function resolveImage(p: any): string {
  if (p.images && p.images.length > 0 && p.images[0]?.url) {
    return p.images[0].url;
  }
  const slug = (p.slug || '').toLowerCase();
  if (slug.includes('beard')) return '/assets/products/beardfully.png';
  if (slug.includes('face') || slug.includes('radiance')) return '/assets/products/facefully.png';
  if (slug.includes('primus')) return '/assets/products/primus.png';
  if (slug.includes('s3x')) return '/assets/images/s3x-cophee.png';
  return `/assets/products/${slug}.png`;
}

export default async function ShopPage() {
  const products = await dataCache.getOrFetch('published_shop_products', async () => {
    try {
      const dbProducts = await prisma.product.findMany({
        where: {
          isPublished: true,
        },
        include: {
          images: { orderBy: { displayOrder: 'asc' } },
          category: true,
        },
        orderBy: {
          displayOrder: 'asc',
        },
      });

      if (dbProducts && dbProducts.length > 0) {
        return dbProducts.map((p) => {
          const pNum = Number(p.price);
          const sNum = p.salePrice ? Number(p.salePrice) : null;
          let calculatedDiscount = p.discountPercent;
          if (pNum > 0 && sNum && sNum < pNum) {
            calculatedDiscount = Math.round(((pNum - sNum) / pNum) * 100);
          }

          const primaryImg = resolveImage(p);
          const imageList = (p.images && p.images.length > 0)
            ? p.images.map((img) => ({ id: img.id, url: img.url, altText: img.altText || p.name, isThumbnail: img.isThumbnail }))
            : [{ id: `img_${p.id}_1`, url: primaryImg, altText: p.name, isThumbnail: true }];

          return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            sku: p.sku,
            shortDescription: p.shortDescription || '',
            description: p.description || '',
            ingredients: p.ingredients || '',
            benefits: p.benefits || '',
            usageInstructions: p.usageInstructions || '',
            warnings: p.warnings || '',
            disclaimers: p.disclaimers || '',
            price: pNum,
            salePrice: sNum,
            discountPercent: calculatedDiscount,
            stockQuantity: p.stockQuantity,
            lowStockThreshold: p.lowStockThreshold,
            isPublished: p.isPublished,
            isFeatured: p.isFeatured,
            displayOrder: p.displayOrder,
            categoryName: p.category?.name || 'Luxury Formulation',
            categoryId: p.categoryId,
            imageUrl: p.images?.[0]?.url || primaryImg,
            images: imageList,
            seoTitle: p.seoTitle || `${p.name} | RAWdeoDRIVE™`,
            seoDescription: p.seoDescription || p.shortDescription || '',
            metaKeywords: p.metaKeywords || '',
          };
        });
      }
    } catch (err) {
      console.error('[ShopPage] Failed to fetch live products from database:', err);
    }
    return mockStore.products.filter((p) => p.isPublished !== false);
  }, 60 * 1000);

  return <ShopClient initialProducts={products} />;
}
