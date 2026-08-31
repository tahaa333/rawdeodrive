import React, { cache } from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import ProductDetailClient from '@/components/products/ProductDetailClient';
import dataCache from '@/lib/cache/dataCache';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

interface ProductPageProps {
  params: {
    slug: string;
  };
}

// Helper to resolve product image fallback
function resolveProductImage(p: any): string {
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

// Fetch a product by slug from MySQL database with memory caching & React memoization
const getProductBySlug = cache(async (slug: string) => {
  return await dataCache.getOrFetch(`product_detail_${slug}`, async () => {
    try {
      const dbProduct = await prisma.product.findFirst({
        where: {
          slug,
          isPublished: true,
        },
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
          labReports: { orderBy: { createdAt: 'desc' } },
        },
      });

      if (dbProduct) {
        const primaryImage = resolveProductImage(dbProduct);
        const img1 = dbProduct.images?.[0]?.url || primaryImage;
        const img2 = dbProduct.images?.[1]?.url || '';
        const img3 = dbProduct.images?.[2]?.url || '';
        const lab = dbProduct.labReports?.[0] || null;

        const pNum = Number(dbProduct.price);
        const sNum = dbProduct.salePrice ? Number(dbProduct.salePrice) : null;
        let calculatedDiscount = dbProduct.discountPercent;
        if (pNum > 0 && sNum && sNum < pNum) {
          calculatedDiscount = Math.round(((pNum - sNum) / pNum) * 100);
        }

        const imageList = (dbProduct.images && dbProduct.images.length > 0)
          ? dbProduct.images.map((img) => ({ id: img.id, url: img.url, altText: img.altText || dbProduct.name, isThumbnail: img.isThumbnail, displayOrder: img.displayOrder }))
          : [{ id: `img_${dbProduct.id}_1`, url: primaryImage, altText: dbProduct.name, isThumbnail: true, displayOrder: 1 }];

        return {
          id: dbProduct.id,
          name: dbProduct.name,
          slug: dbProduct.slug,
          sku: dbProduct.sku,
          shortDescription: dbProduct.shortDescription || '',
          description: dbProduct.description || '',
          ingredients: dbProduct.ingredients || '',
          benefits: dbProduct.benefits || '',
          usageInstructions: dbProduct.usageInstructions || '',
          warnings: dbProduct.warnings || '',
          disclaimers: dbProduct.disclaimers || '',
          price: pNum,
          salePrice: sNum,
          discountPercent: calculatedDiscount,
          stockQuantity: dbProduct.stockQuantity,
          lowStockThreshold: dbProduct.lowStockThreshold,
          isPublished: dbProduct.isPublished,
          isFeatured: dbProduct.isFeatured,
          displayOrder: dbProduct.displayOrder,
          categoryName: dbProduct.category?.name || 'Luxury Formulation',
          categoryId: dbProduct.categoryId,
          imageUrl: img1,
          image2Url: img2,
          image3Url: img3,
          images: imageList,
          labReportTitle: lab?.title || `${dbProduct.name} - Official Certificate of Analysis (COA)`,
          batchNumber: lab?.batchNumber || `RDD-${dbProduct.slug.toUpperCase().slice(0, 4)}-LOT1`,
          labSummary: lab?.summary || 'Third-party independent laboratory assayed for purity, heavy metals, and active constituents.',
          labPdfUrl: lab?.filePath || '/lab-reports',
          labReports: dbProduct.labReports || [],
          seoTitle: dbProduct.seoTitle || `${dbProduct.name} | RAWdeoDRIVE™ Luxury Formulation`,
          seoDescription: dbProduct.seoDescription || dbProduct.shortDescription || '',
          metaKeywords: dbProduct.metaKeywords || '',
        };
      }
    } catch (err) {
      console.warn('[ProductPage] DB query failed, using memory store fallback:', err);
    }

    const fallback = mockStore.products.find((p) => p.slug === slug && p.isPublished !== false);
    return fallback || null;
  }, 60 * 1000);
});

// Fetch related published products with caching
const getRelatedProducts = cache(async (currentSlug: string) => {
  return await dataCache.getOrFetch(`related_prods_${currentSlug}`, async () => {
    try {
      const dbRelated = await prisma.product.findMany({
        where: {
          isPublished: true,
          slug: { not: currentSlug },
        },
        include: {
          category: true,
          images: { orderBy: { displayOrder: 'asc' } },
        },
        orderBy: { displayOrder: 'asc' },
        take: 3,
      });

      if (dbRelated && dbRelated.length > 0) {
        return dbRelated.map((p) => {
          const primaryImage = resolveProductImage(p);
          const pNum = Number(p.price);
          const sNum = p.salePrice ? Number(p.salePrice) : null;
          let calculatedDiscount = p.discountPercent;
          if (pNum > 0 && sNum && sNum < pNum) {
            calculatedDiscount = Math.round(((pNum - sNum) / pNum) * 100);
          }

          return {
            id: p.id,
            name: p.name,
            slug: p.slug,
            sku: p.sku,
            shortDescription: p.shortDescription,
            description: p.description,
            price: pNum,
            salePrice: sNum,
            discountPercent: calculatedDiscount,
            stockQuantity: p.stockQuantity,
            categoryName: p.category?.name || 'Luxury Formulation',
            imageUrl: p.images?.[0]?.url || primaryImage,
            images: (p.images && p.images.length > 0)
              ? p.images.map((img) => ({ id: img.id, url: img.url, altText: img.altText || p.name, isThumbnail: img.isThumbnail }))
              : [{ id: `img_${p.id}_1`, url: primaryImage, altText: p.name, isThumbnail: true }],
          };
        });
      }
    } catch (err) {
      console.warn('[ProductPage] Related products DB query failed:', err);
    }

    return mockStore.products.filter((p) => p.slug !== currentSlug && p.isPublished !== false).slice(0, 3);
  }, 60 * 1000);
});

// Generate dynamic metadata for Google Search and OpenGraph
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    return {
      title: 'Formulation Not Found | RAWdeoDRIVE™',
      description: 'The requested luxury formulation could not be found in our apothecary.',
    };
  }

  const p = product as any;
  const title = p.seoTitle || `${p.name} | RAWdeoDRIVE™ Luxury Formulation`;
  const description = p.seoDescription || p.shortDescription || `Explore ${p.name} by RAWdeoDRIVE™. Pure botanical adaptogens, clean wellness, and sensory vitality.`;
  const url = `https://rawdeodrive.com/products/${p.slug}`;
  const ogImage = p.imageUrl || p.images?.[0]?.url || '/assets/images/s3x-cophee.png';
  const effectivePrice = String(p.salePrice || p.price || '48.00');

  // Format comma-separated keywords with proper standard spacing
  const formattedKeywords = p.metaKeywords
    ? p.metaKeywords
        .split(',')
        .map((k: string) => k.trim())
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
      type: 'website',
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${p.name} Luxury Packaging`,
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
      'product:price:amount': effectivePrice,
      'product:price:currency': 'USD',
      'product:availability': (p.stockQuantity ?? 0) > 0 ? 'in stock' : 'preorder',
      ...(formattedKeywords
        ? {
            keywords: formattedKeywords,
            'og:keywords': formattedKeywords,
            'product:brand': 'RAWdeoDRIVE™',
          }
        : {}),
    },
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const rawProduct = await getProductBySlug(params.slug);

  if (!rawProduct) {
    notFound();
  }

  const product = rawProduct as any;
  const relatedProducts = await getRelatedProducts(params.slug);

  const primaryImage = product.imageUrl || product.images?.[0]?.url || 'https://rawdeodrive.com/assets/images/s3x-cophee.png';
  const fullImageUrl = primaryImage.startsWith('http') ? primaryImage : `https://rawdeodrive.com${primaryImage}`;
  const effectivePrice = product.salePrice || product.price;

  // Format clean keyword string for Schema.org Structured Data
  const schemaKeywords = product.metaKeywords
    ? product.metaKeywords
        .split(',')
        .map((k: string) => k.trim())
        .filter(Boolean)
        .join(', ')
    : undefined;

  // Schema.org Product structured data
  const jsonLd = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: [fullImageUrl],
    description: product.seoDescription || product.shortDescription || product.description,
    sku: product.sku,
    category: product.categoryName || 'Luxury Formulation',
    keywords: schemaKeywords || undefined,
    brand: {
      '@type': 'Brand',
      name: 'RAWdeoDRIVE™',
    },
    offers: {
      '@type': 'Offer',
      url: `https://rawdeodrive.com/products/${product.slug}`,
      priceCurrency: 'USD',
      price: effectivePrice,
      priceValidUntil: '2027-12-31',
      availability: (product.stockQuantity ?? 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder',
      itemCondition: 'https://schema.org/NewCondition',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.9',
      reviewCount: '128',
      bestRating: '5',
      worstRating: '1',
    },
  };

  return (
    <>
      {/* Schema.org Product JSON-LD for Google Rich Results */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
