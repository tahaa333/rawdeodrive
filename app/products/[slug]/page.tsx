'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useParams, useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Zap,
  ShieldCheck,
  Sparkles,
  FileText,
  Check,
  Plus,
  Minus,
  ArrowRight,
  Truck,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';
import mockStore, { MockProduct } from '@/lib/db/mockStore';
import { AnalyticsEvents } from '@/lib/analytics/events';
import ProductCard from '@/components/products/ProductCard';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<'ingredients' | 'benefits' | 'usage' | 'lab'>('ingredients');
  const [addedNotice, setAddedNotice] = useState(false);

  const { addItem, setIsCartOpen } = useCart();
  const [allProducts, setAllProducts] = useState<any[]>([]);

  useEffect(() => {
    async function loadProduct() {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/products?publishedOnly=true');
        const data = await res.json();
        if (data.success && Array.isArray(data.products) && data.products.length > 0) {
          const publishedList = data.products.filter((p: any) => p.isPublished !== false);
          setAllProducts(publishedList);
          const found = publishedList.find((p: any) => p.slug === slug);
          if (found && found.isPublished !== false) {
            // Build gallery array
            let gallery: any[] = [];
            if (found.images && Array.isArray(found.images) && found.images.length > 0) {
              gallery = [...found.images];
            } else if (found.imageUrl) {
              gallery.push({ id: `img_${found.id}_1`, url: found.imageUrl, altText: found.name, isThumbnail: true });
            }
            if (found.image2Url && !gallery.some((g) => g.url === found.image2Url)) {
              gallery.push({ id: `img_${found.id}_2`, url: found.image2Url, altText: `${found.name} Angle 2`, isThumbnail: false });
            }
            if (found.image3Url && !gallery.some((g) => g.url === found.image3Url)) {
              gallery.push({ id: `img_${found.id}_3`, url: found.image3Url, altText: `${found.name} Angle 3`, isThumbnail: false });
            }

            if (gallery.length === 0) {
              const fallbackUrl =
                (slug.includes('beard') ? '/assets/products/beardfully.png' : null) ||
                (slug.includes('face') || slug.includes('radiance') ? '/assets/products/facefully.png' : null) ||
                (slug.includes('primus') ? '/assets/products/primus.png' : null) ||
                (slug.includes('s3x') ? '/assets/images/s3x-cophee.png' : null) ||
                `/assets/products/${slug}.png` ||
                '/assets/images/s3x-cophee.png';
              gallery.push({ id: `img_${found.id}_1`, url: fallbackUrl, altText: found.name, isThumbnail: true });
            }

            const initialImg = gallery[0]?.url || found.imageUrl || '/assets/images/s3x-cophee.png';
            setProduct({ ...found, images: gallery });
            setSelectedImage(initialImg);

            AnalyticsEvents.viewItem({
              id: found.id,
              name: found.name,
              price: found.salePrice || found.price,
              category: found.categoryName,
            });
            return;
          }
        }
      } catch (err) {
        console.warn('Live product query failed, using fallback:', err);
      } finally {
        setLoading(false);
      }

      // Fallback
      const publishedFallback = mockStore.products.filter((p) => p.isPublished !== false);
      setAllProducts(publishedFallback);
      const fallback = publishedFallback.find((p) => p.slug === slug);
      if (fallback && fallback.isPublished !== false) {
        setProduct(fallback);
        const resolvedImg =
          (fallback as any).imageUrl ||
          fallback.images?.[0]?.url ||
          (slug.includes('beard') ? '/assets/products/beardfully.png' : null) ||
          '/assets/images/s3x-cophee.png';
        setSelectedImage(resolvedImg);
      } else {
        setProduct(null);
      }
    }

    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] text-white pt-32 text-center flex flex-col items-center justify-center space-y-4">
        <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-zinc-400 font-serif-luxury tracking-widest text-xs uppercase">Accessing Formulation Vault...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#050505] text-white pt-32 text-center space-y-6">
        <h1 className="text-3xl font-serif-luxury text-gold-gradient">Formulation Not Found</h1>
        <p className="text-zinc-400 text-sm">The requested product does not exist in our apothecary.</p>
        <Link
          href="/shop"
          className="inline-block px-8 py-3 bg-gold-gradient text-black font-bold text-xs uppercase tracking-widest rounded"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isOutOfStock = (product.stockQuantity ?? 0) <= 0;
  const effectivePrice = product.salePrice || product.price;
  const isDiscounted = !!product.salePrice && product.salePrice < product.price;
  const discountPercent = isDiscounted
    ? (product.discountPercent || Math.round(((Number(product.price) - Number(product.salePrice)) / Number(product.price)) * 100))
    : 0;

  const liveSource = allProducts.length > 0 ? allProducts : mockStore.products;
  const relatedProducts = liveSource
    .filter((p) => (p.slug ? p.slug !== slug : p.id !== product.id))
    .slice(0, 3);

  // Lab report resolution
  const linkedLabReports = product.labReports && product.labReports.length > 0 ? product.labReports : [];
  const primaryLabTitle = product.labReportTitle || linkedLabReports[0]?.title || `${product.name} Certificate of Analysis (COA)`;
  const primaryBatchNumber = product.batchNumber || linkedLabReports[0]?.batchNumber || `RDD-${product.slug?.toUpperCase().slice(0, 4)}-LOT1`;
  const primaryLabSummary = product.labSummary || linkedLabReports[0]?.summary || 'Third-party independent laboratory assayed for purity, heavy metals, and botanical active constituents.';
  const primaryLabPdfUrl = product.labPdfUrl || linkedLabReports[0]?.filePath || linkedLabReports[0]?.fileUrl || '/lab-reports';

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        price: product.price,
        salePrice: product.salePrice,
        thumbnailUrl: product.images?.[0]?.url || product.imageUrl || '/assets/images/s3x-cophee.png',
      },
      quantity
    );
    setAddedNotice(true);
    setTimeout(() => setAddedNotice(false), 3000);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku,
        price: product.price,
        salePrice: product.salePrice,
        thumbnailUrl: product.images?.[0]?.url || product.imageUrl || '/assets/images/s3x-cophee.png',
      },
      quantity
    );
    router.push('/checkout');
  };

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-24 min-h-screen transition-colors duration-500">
      {/* Breadcrumb Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 text-xs text-zinc-600 dark:text-zinc-500">
        <Link href="/" className="hover:text-amber-700 dark:hover:text-amber-300">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-amber-700 dark:hover:text-amber-300">Shop</Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900 dark:text-zinc-300 font-medium">{product.name}</span>
      </div>

      {/* Main Product Presentation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Gallery Column (6 cols) */}
          <div className="lg:col-span-6 space-y-4">
            {/* Primary Main Image Box */}
            <div className="relative w-full h-[400px] sm:h-[500px] bg-white dark:bg-[#0A0A0D] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-8 flex items-center justify-center shadow-[0_10px_35px_rgba(184,134,11,0.08)] dark:shadow-2xl overflow-hidden group">
              <div className="absolute inset-0 bg-gold-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              <Image
                src={selectedImage || product.images?.[0]?.url || product.imageUrl || '/assets/images/s3x-cophee.png'}
                alt={product.name}
                fill
                unoptimized
                className="object-contain p-6 transition-transform duration-500 group-hover:scale-105"
                priority
              />
            </div>

            {/* Thumbnail Selectors */}
            {product.images && product.images.length > 1 && (
              <div className="flex space-x-3 overflow-x-auto pb-2">
                {product.images.map((img: any, idx: number) => {
                  const isSelected = selectedImage === img.url;
                  return (
                    <button
                      key={img.id || img.url || idx}
                      onClick={() => setSelectedImage(img.url)}
                      className={`relative w-20 h-20 bg-white dark:bg-zinc-950 rounded border p-2 flex-shrink-0 transition-all ${
                        isSelected
                          ? 'border-amber-500 dark:border-amber-400 shadow-[0_0_12px_rgba(212,175,55,0.4)] scale-105'
                          : 'border-zinc-300 dark:border-zinc-800 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Image
                        src={img.url}
                        alt={img.altText || product.name}
                        fill
                        unoptimized
                        className="object-contain p-1"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Product Purchasing Details Column (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            {/* Category & SKU */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-bold">
                {product.categoryName || 'Luxury Formulation'}
              </span>
              <span className="text-xs text-zinc-500 tracking-wider font-mono">
                SKU: {product.sku}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
              {product.name}
            </h1>

            {/* Price & Stock */}
            <div className="flex items-baseline space-x-4">
              <span className="text-3xl font-extrabold text-amber-700 dark:text-amber-400 font-mono">
                {formatPrice(effectivePrice)}
              </span>
              {isDiscounted && (
                <span className="text-base text-zinc-400 dark:text-zinc-500 line-through font-mono">
                  {formatPrice(product.price)}
                </span>
              )}
              {isDiscounted && discountPercent > 0 && (
                <span className="px-2.5 py-0.5 bg-amber-400 text-black font-extrabold text-xs uppercase tracking-widest rounded shadow">
                  SAVE {discountPercent}%
                </span>
              )}
            </div>

            {/* Stock State */}
            <div className="flex items-center space-x-2 text-xs">
              <span className={`w-2.5 h-2.5 rounded-full ${isOutOfStock ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
              <span className={`font-medium ${isOutOfStock ? 'text-red-500' : 'text-zinc-700 dark:text-zinc-300'}`}>
                {isOutOfStock ? 'Out of Stock · Vault Allocation Closed' : 'In Stock — Guaranteed USA Dispatch'}
              </span>
            </div>

            {/* Short Description */}
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
              {product.shortDescription}
            </p>

            {/* Purchasing Control Bar */}
            <div className="pt-4 space-y-4 border-y border-zinc-200 dark:border-zinc-800/80 py-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Quantity Selector */}
                <div className="flex items-center space-x-4 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded px-4 py-3 w-full sm:w-auto justify-between sm:justify-start">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mr-2">Qty:</span>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      disabled={isOutOfStock}
                      className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold text-zinc-900 dark:text-white w-6 text-center font-mono">{quantity}</span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      disabled={isOutOfStock}
                      className="text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`w-full sm:flex-1 py-4 font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm transition-all flex items-center justify-center space-x-2 shadow-md ${
                    isOutOfStock
                      ? 'bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-400 cursor-not-allowed opacity-60'
                      : 'bg-gold-gradient text-black hover:brightness-110 active:scale-95 shadow-[0_0_20px_rgba(212,175,55,0.3)]'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{isOutOfStock ? 'OUT OF STOCK' : 'ADD TO LUXURY BAG'}</span>
                </button>
              </div>

              {/* Buy Now Button */}
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className={`w-full py-3.5 font-bold text-xs tracking-[0.25em] uppercase rounded-sm transition-all flex items-center justify-center space-x-2 ${
                  isOutOfStock
                    ? 'bg-zinc-100 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 text-zinc-400 cursor-not-allowed opacity-40'
                    : 'bg-white dark:bg-zinc-900 border border-amber-600/50 dark:border-amber-500/50 text-amber-900 dark:text-amber-300 hover:bg-amber-500/10 hover:border-amber-500 shadow-sm'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{isOutOfStock ? 'RESERVATION CURRENTLY CLOSED' : 'INSTANT SECURE CHECKOUT'}</span>
              </button>

              {addedNotice && (
                <div className="p-3 bg-amber-100 dark:bg-amber-950/40 border border-amber-500/40 rounded text-center text-xs text-amber-900 dark:text-amber-300 animate-in fade-in">
                  ✓ Successfully added to your bag.
                </div>
              )}
            </div>

            {/* Service & Delivery Badges */}
            <div className="grid grid-cols-2 gap-4 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center space-x-2.5">
                <Truck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>Complimentary US Delivery Available</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>Third-Party Lab Tested</span>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Tabs: Ingredients, Benefits, Ritual/Usage, Lab Reports */}
        <div className="mt-20 border-t border-zinc-200 dark:border-zinc-800 pt-12">
          {/* Tab Navigation */}
          <div className="flex space-x-4 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto pb-px">
            <button
              onClick={() => setActiveTab('ingredients')}
              className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all relative ${
                activeTab === 'ingredients' ? 'text-amber-800 dark:text-amber-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
            >
              Formulation & Botanicals
              {activeTab === 'ingredients' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 dark:bg-amber-400" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('benefits')}
              className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all relative ${
                activeTab === 'benefits' ? 'text-amber-800 dark:text-amber-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
            >
              Experience & Benefits
              {activeTab === 'benefits' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 dark:bg-amber-400" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('usage')}
              className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all relative ${
                activeTab === 'usage' ? 'text-amber-800 dark:text-amber-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
            >
              Ritual & Preparation
              {activeTab === 'usage' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 dark:bg-amber-400" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('lab')}
              className={`pb-4 px-2 text-xs uppercase tracking-[0.2em] font-bold transition-all relative ${
                activeTab === 'lab' ? 'text-amber-800 dark:text-amber-400' : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300'
              }`}
            >
              Lab Tests & COA
              {activeTab === 'lab' && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 dark:bg-amber-400" />
              )}
            </button>
          </div>

          {/* Tab Content Panes */}
          <div className="py-8 text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed max-w-4xl">
            {activeTab === 'ingredients' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-serif-luxury text-xl font-bold text-zinc-900 dark:text-white">Full Ingredient Profile</h3>
                <p className="bg-white dark:bg-zinc-950 p-6 rounded border border-zinc-200 dark:border-zinc-800 font-mono text-xs text-amber-900 dark:text-amber-200/90 leading-loose shadow-sm">
                  {product.ingredients || 'Organic botanical formulation.'}
                </p>
                {product.disclaimers && (
                  <p className="text-xs text-zinc-500 italic mt-4">{product.disclaimers}</p>
                )}
              </div>
            )}

            {activeTab === 'benefits' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-serif-luxury text-xl font-bold text-zinc-900 dark:text-white">Sensory & Physiological Experience</h3>
                <div className="whitespace-pre-line text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed bg-white dark:bg-zinc-950 p-6 rounded border border-zinc-200 dark:border-zinc-800 shadow-sm">
                  {product.benefits || 'Crafted for sensory elevation and physical vitality.'}
                </div>
              </div>
            )}

            {activeTab === 'usage' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-serif-luxury text-xl font-bold text-zinc-900 dark:text-white">The Daily Ritual</h3>
                <div className="bg-white dark:bg-zinc-950 p-6 rounded border border-zinc-200 dark:border-zinc-800 space-y-4 shadow-sm">
                  <p>{product.usageInstructions || 'Stir 1 scoop into hot water or plant milk.'}</p>
                  {product.warnings && (
                    <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 text-xs text-amber-800 dark:text-amber-300/80">
                      <strong>Notice:</strong> {product.warnings}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'lab' && (
              <div className="space-y-4 animate-in fade-in">
                <h3 className="font-serif-luxury text-xl font-bold text-zinc-900 dark:text-white">Independent Laboratory Assays</h3>
                <div className="p-6 bg-white dark:bg-zinc-950 border border-[#D4AF37]/40 dark:border-amber-500/30 rounded space-y-3 shadow-md">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="font-bold text-zinc-900 dark:text-white text-base">{primaryLabTitle}</h4>
                    <span className="text-xs text-amber-800 dark:text-amber-400 font-mono bg-amber-100 dark:bg-amber-400/10 px-2.5 py-1 rounded border border-amber-400/30 w-fit">
                      Lot / Batch: {primaryBatchNumber}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{primaryLabSummary}</p>
                  <div className="pt-3">
                    <a
                      href={primaryLabPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-2 text-xs text-amber-800 dark:text-amber-400 hover:text-white hover:bg-amber-500 border border-amber-500/50 px-4 py-2.5 rounded font-semibold uppercase tracking-wider transition-all"
                    >
                      <FileText className="w-4 h-4" />
                      <span>View Official Certificate of Analysis (COA PDF)</span>
                      <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Formulations */}
        <div className="mt-20 border-t border-zinc-200 dark:border-zinc-800 pt-16">
          <h3 className="font-serif-luxury text-2xl font-bold text-zinc-900 dark:text-white text-center mb-10">
            Complementary Formulations
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
