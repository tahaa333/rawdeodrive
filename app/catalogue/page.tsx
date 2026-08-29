import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Sparkles, ArrowRight, BookOpen } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Curated Catalogue | The Rituals of RAWdeoDRIVE™',
  description: 'Editorial discovery lookbook showcasing the full spectrum of RAWdeoDRIVE caffeine-free instant botanical Cophee and face elixirs.',
};

export default async function CataloguePage() {
  let products: any[] = [];
  try {
    const dbProds = await prisma.product.findMany({
      where: { isPublished: true },
      include: { images: { orderBy: { displayOrder: 'asc' } }, category: true },
      orderBy: { displayOrder: 'asc' },
    });
    if (dbProds && dbProds.length > 0) {
      products = dbProds.map((p) => ({
        ...p,
        price: Number(p.price),
        salePrice: p.salePrice ? Number(p.salePrice) : null,
        categoryName: p.category?.name || 'Luxury Formulation',
        images: p.images.length > 0 ? p.images : [{ id: 'img_1', url: '/assets/images/s3x-cophee.png', altText: p.name, isThumbnail: true }],
      }));
    } else {
      products = mockStore.products.filter((p) => p.isPublished !== false);
    }
  } catch {
    products = mockStore.products.filter((p) => p.isPublished !== false);
  }

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-24 min-h-screen transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Title */}
        <div className="text-center space-y-4 mb-16">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Volume I · Edition 2026</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            THE EDITORIAL CATALOGUE
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto font-light leading-relaxed">
            A curated discovery of botanical elixirs, sensory rituals, and the art of feeling faaabulous in your own body.
          </p>
        </div>

        {/* Lookbook Sections */}
        <div className="space-y-16">
          {products.map((product, index) => {
            const isEven = index % 2 === 0;
            const effectivePrice = product.salePrice || product.price;
            const heroImg = product.images[0]?.url || '/assets/images/s3x-cophee.png';

            return (
              <div
                key={product.id}
                className="bg-white dark:bg-[#09090C] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg overflow-hidden p-6 lg:p-12 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-2xl hover:border-amber-400 transition-colors"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  {/* Visual Stage */}
                  <div className={`lg:col-span-5 ${isEven ? 'order-1' : 'order-1 lg:order-2'}`}>
                    <div className="relative w-full h-80 sm:h-96 rounded-md bg-[#FAF6EE] dark:bg-gradient-to-b dark:from-[#141419] dark:to-[#08080A] border border-amber-500/20 dark:border-zinc-800 p-6 flex items-center justify-center group overflow-hidden shadow-inner">
                      <Image
                        src={heroImg}
                        alt={product.name}
                        fill
                        className="object-contain p-6 transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                  </div>

                  {/* Editorial Description & Specs */}
                  <div className={`lg:col-span-7 space-y-6 ${isEven ? 'order-2' : 'order-2 lg:order-1'}`}>
                    <div className="space-y-2">
                      <span className="text-[10px] uppercase tracking-[0.25em] text-amber-800 dark:text-amber-400 font-bold block">
                        {product.categoryName} · SKU {product.sku}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-serif-luxury font-bold text-zinc-900 dark:text-white">
                        {product.name}
                      </h2>
                    </div>

                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                      {product.description}
                    </p>

                    {product.ingredients && (
                      <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded">
                        <span className="text-[10px] uppercase tracking-widest text-amber-900 dark:text-amber-300 font-bold block mb-1">
                          Botanical Formulation:
                        </span>
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {product.ingredients}
                        </p>
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200 dark:border-zinc-800/80">
                      <div>
                        <div className="text-xl font-bold text-amber-800 dark:text-amber-400">
                          {formatPrice(effectivePrice)}
                        </div>
                        <span className="text-[10px] text-zinc-500 uppercase tracking-widest">
                          USA Direct Shipping · 100% Caffeine-Free
                        </span>
                      </div>

                      <div className="flex space-x-4 w-full sm:w-auto">
                        <Link
                          href={`/products/${product.slug}`}
                          className="w-full sm:w-auto px-6 py-3.5 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded-sm shadow-md hover:brightness-110 transition-all flex items-center justify-center space-x-2"
                        >
                          <span>DISCOVER & PURCHASE</span>
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
