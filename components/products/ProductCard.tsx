'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingBag, Sparkles } from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { formatPrice } from '@/lib/utils';
import { MockProduct } from '@/lib/db/mockStore';

interface ProductCardProps {
  product: MockProduct;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const effectivePrice = product.salePrice || product.price;
  const isDiscounted = !!product.salePrice && product.salePrice < product.price;
  const thumbnail =
    (product as any).imageUrl ||
    product.images?.find((img) => img.isThumbnail)?.url ||
    product.images?.[0]?.url ||
    (product.slug?.includes('beard') ? '/assets/products/beardfully.png' : null) ||
    (product.slug?.includes('face') || product.slug?.includes('radiance') ? '/assets/products/facefully.png' : null) ||
    (product.slug?.includes('primus') ? '/assets/products/primus.png' : null) ||
    (product.slug?.includes('s3x') ? '/assets/images/s3x-cophee.png' : null) ||
    `/assets/products/${product.slug}.png` ||
    '/assets/images/s3x-cophee.png';

  const isOutOfStock = (product.stockQuantity ?? 0) <= 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock) return;
    addItem({
      id: product.id,
      name: product.name,
      slug: product.slug,
      sku: product.sku,
      price: product.price,
      salePrice: product.salePrice,
      thumbnailUrl: thumbnail,
    });
  };

  return (
    <div className="group relative h-full bg-[#FFFFFF] dark:bg-[#0C0C0E] border border-[#D4AF37]/30 dark:border-amber-500/20 rounded-md overflow-hidden transition-all duration-500 hover:border-amber-500 dark:hover:border-amber-400/60 shadow-[0_4px_20px_rgba(184,134,11,0.06)] dark:shadow-none hover:shadow-[0_10px_35px_rgba(212,175,55,0.15)] flex flex-col justify-between">
      {/* Discount / Out of Stock / Category Badge */}
      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-col space-y-1">
        {isOutOfStock ? (
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-red-950/90 border border-red-500/60 text-red-300 font-extrabold text-[8px] sm:text-[10px] tracking-widest uppercase rounded shadow">
            OUT OF STOCK
          </span>
        ) : isDiscounted ? (
          <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 bg-amber-400 text-black font-extrabold text-[8px] sm:text-[10px] tracking-widest uppercase rounded shadow">
            SAVE {product.discountPercent || Math.round(((Number(product.price) - Number(product.salePrice)) / Number(product.price)) * 100)}%
          </span>
        ) : null}
        <span className="px-1.5 py-0.5 sm:px-2 sm:py-0.5 bg-white/90 dark:bg-black/70 backdrop-blur-sm border border-black/10 dark:border-white/10 text-zinc-800 dark:text-zinc-300 text-[8px] sm:text-[9px] tracking-wider uppercase rounded font-semibold">
          {product.categoryName}
        </span>
      </div>

      {/* Product Image Stage */}
      <Link href={`/products/${product.slug}`} className="block relative w-full h-44 sm:h-72 lg:h-80 flex-shrink-0 bg-gradient-to-b from-[#FAF6F0] to-[#EFE7DC] dark:from-[#141418] dark:to-[#0A0A0C] overflow-hidden p-3 sm:p-6 transition-colors duration-500">
        <div className="absolute inset-0 bg-gold-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
        <div className="relative w-full h-full">
          <Image
            src={thumbnail}
            alt={product.name}
            fill
            className={`object-contain transition-transform duration-700 ease-out group-hover:scale-110 ${
              isOutOfStock ? 'opacity-60 grayscale-[40%]' : ''
            }`}
          />
        </div>
      </Link>

      {/* Product Info */}
      <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="flex-1 flex flex-col justify-start">
          <Link href={`/products/${product.slug}`} className="block group-hover:text-amber-600 dark:group-hover:text-amber-300 transition-colors min-h-[28px] sm:min-h-[44px] flex items-center">
            <h3 className="font-serif-luxury text-xs sm:text-base lg:text-lg font-bold text-zinc-900 dark:text-zinc-100 tracking-wide line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <p className="text-[11px] sm:text-xs text-zinc-600 dark:text-zinc-400 mt-1 line-clamp-2 leading-relaxed font-light hidden sm:block min-h-[36px]">
            {product.shortDescription}
          </p>
        </div>

        {/* Pricing & Quick Add Button */}
        <div className="pt-2.5 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center justify-between gap-2 mt-auto">
          <div className="min-w-0">
            <div className="flex items-baseline space-x-1.5 sm:space-x-2">
              <span className="text-sm sm:text-lg font-bold text-amber-700 dark:text-amber-400">
                {formatPrice(effectivePrice)}
              </span>
              {isDiscounted && (
                <span className="text-[10px] sm:text-xs text-zinc-400 dark:text-zinc-500 line-through">
                  {formatPrice(product.price)}
                </span>
              )}
            </div>
            <span className={`text-[9px] sm:text-[10px] uppercase tracking-widest block font-medium truncate ${
              isOutOfStock ? 'text-red-500 dark:text-red-400' : 'text-zinc-500 dark:text-zinc-500'
            }`}>
              {isOutOfStock ? 'Out of Stock' : 'USA Direct'}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`px-3 sm:px-4 py-2 sm:py-2.5 rounded font-bold text-[10px] sm:text-xs uppercase tracking-wider transition-all flex items-center space-x-1.5 shadow-md flex-shrink-0 ${
              isOutOfStock
                ? 'bg-zinc-200 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-800 text-zinc-400 dark:text-zinc-500 cursor-not-allowed opacity-60'
                : 'bg-gold-gradient text-black hover:brightness-110 active:scale-95'
            }`}
            title={isOutOfStock ? 'Currently Out of Stock' : 'Add to Cart'}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="inline-block">
              {isOutOfStock ? 'Sold' : 'Add'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
