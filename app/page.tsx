import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Sparkles, Compass, ShieldCheck } from 'lucide-react';
import HeroCarousel from '@/components/hero/HeroCarousel';
import ProductCard from '@/components/products/ProductCard';
import ProductShowcase from '@/components/products/ProductShowcase';
import TestimonialsSection from '@/components/home/TestimonialsSection';
import BlogSection from '@/components/home/BlogSection';
import FAQSection from '@/components/home/FAQSection';
import { InstagramIcon, FacebookIcon, XIcon, WhatsAppIcon } from '@/components/ui/SocialIcons';
import CMSService from '@/lib/services/CMSService';
import BlogService from '@/lib/services/BlogService';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

// Dynamic server-side rendering for up-to-date CMS & products
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function HomePage() {
  // Fetch hero slides, testimonials, and FAQs from CMS
  const heroSlides = await CMSService.getHeroSlides();
  const testimonials = await CMSService.getTestimonials();
  const faqs = await CMSService.getFAQs();
  const blogs = await BlogService.getPublishedBlogs({ limit: 4 });

  // Query live catalogue products directly from MySQL (Top 4 Priority Only)
  let catalogueProducts: any[] = [];
  try {
    const dbProds = await prisma.product.findMany({
      where: { isPublished: true },
      include: { images: true, category: true },
      orderBy: { displayOrder: 'asc' },
    });
    if (dbProds && dbProds.length > 0) {
      catalogueProducts = dbProds.map((p) => ({
        ...p,
        price: Number(p.price),
        salePrice: p.salePrice ? Number(p.salePrice) : null,
        categoryName: p.category?.name || 'Luxury Formulation',
      }));
    } else {
      catalogueProducts = mockStore.products
        .filter((p) => p.isPublished !== false)
        .sort((a, b) => ((a as any).displayOrder || 0) - ((b as any).displayOrder || 0));
    }
  } catch (err) {
    catalogueProducts = mockStore.products
      .filter((p) => p.isPublished !== false)
      .sort((a, b) => ((a as any).displayOrder || 0) - ((b as any).displayOrder || 0));
  }

  // Strictly take top 4 priority formulations for the homepage storefront
  catalogueProducts = catalogueProducts.slice(0, 4);

  return (
    <div className="relative flex flex-col w-full bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white overflow-hidden min-h-screen transition-colors duration-500">
      {/* 1. HERO CAROUSEL (Top showcase without silhouettes) */}
      <div className="relative z-20">
        <HeroCarousel slides={heroSlides} />
      </div>

      {/* 2. PC DESKTOP SILHOUETTE BACKGROUND LAYER (Active in both light and dark modes) */}
      <div className="hidden lg:block pointer-events-none absolute inset-x-0 top-[85vh] bottom-0 z-0 overflow-hidden">
        {/* Left Side: Male Silhouette */}
        <div className="fixed top-24 left-0 w-[380px] xl:w-[480px] 2xl:w-[540px] h-[85vh] pointer-events-none z-0 opacity-20 dark:opacity-25 mix-blend-multiply dark:mix-blend-screen select-none transition-opacity duration-500">
          <Image
            src="/assets/images/male.png"
            alt="RAWdeoDRIVE Masculine Silhouette"
            fill
            className="object-contain object-left-top filter grayscale contrast-150 brightness-75 dark:brightness-95 dark:contrast-125"
            priority
          />
          {/* Subtle horizontal & vertical gradient masks */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#FAF4EB] dark:to-[#050505] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF4EB]/50 dark:from-[#050505]/40 via-transparent to-[#FAF4EB] dark:to-[#050505] pointer-events-none" />
        </div>

        {/* Right Side: Female Silhouette */}
        <div className="fixed top-24 right-0 w-[380px] xl:w-[480px] 2xl:w-[540px] h-[85vh] pointer-events-none z-0 opacity-20 dark:opacity-25 mix-blend-multiply dark:mix-blend-screen select-none transition-opacity duration-500">
          <Image
            src="/assets/images/female.png"
            alt="RAWdeoDRIVE Feminine Silhouette"
            fill
            className="object-contain object-right-top filter grayscale contrast-150 brightness-75 dark:brightness-95 dark:contrast-125"
            priority
          />
          {/* Subtle horizontal & vertical gradient masks */}
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-[#FAF4EB] dark:to-[#050505] pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#FAF4EB]/50 dark:from-[#050505]/40 via-transparent to-[#FAF4EB] dark:to-[#050505] pointer-events-none" />
        </div>
      </div>

      {/* 3. MAIN HOMEPAGE CONTENT (Rendered with relative z-10 for supreme contrast & elegance) */}
      <div className="relative z-10 flex flex-col w-full">
        {/* 2. ABOUT COMPANY SECTION (Summary on Homepage with Noise Grain) */}
        <section className="section-noise-grain relative py-12 sm:py-20 lg:py-24 bg-[#08080A]/85 dark:bg-[#08080A]/85 bg-[#F5EFEB]/90 backdrop-blur-sm border-y border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30 overflow-hidden">
          {/* Vertical Yellow Strip with Social Media Channels on Right Edge */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#D4AF37] text-black py-3 sm:py-4 px-1.5 sm:px-2.5 rounded-l-md shadow-[0_0_20px_rgba(212,175,55,0.4)] flex flex-col items-center space-y-3 sm:space-y-3.5 z-20">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black hover:text-white transition-colors p-0.5 sm:p-1"
              title="Instagram"
              aria-label="Instagram"
            >
              <InstagramIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black hover:text-white transition-colors p-0.5 sm:p-1"
              title="Facebook"
              aria-label="Facebook"
            >
              <FacebookIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black hover:text-white transition-colors p-0.5 sm:p-1"
              title="X (Twitter)"
              aria-label="X (Twitter)"
            >
              <XIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </a>
            <a
              href="https://wa.me/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-black hover:text-white transition-colors p-0.5 sm:p-1"
              title="WhatsApp"
              aria-label="WhatsApp"
            >
              <WhatsAppIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </a>
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pr-9 sm:pr-6 text-left sm:text-center space-y-4 sm:space-y-8 relative z-10">
            <div className="hidden sm:inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
              <Compass className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>The Creative Health Philosophy</span>
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight leading-tight max-w-3xl sm:mx-auto">
              "The Greatest Luxury Is Feeling Faaabulous In Your Own Body."
            </h2>

            <p className="text-xs sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-3xl sm:mx-auto font-light">
              RAWdeo Drive™ is a creative health culture. Every formulation begins with experience—then ingredients. Health need not feel restrictive, intimidating, or joyless. It can be beautiful. Effortless. Intelligent. Refinement over restriction. Enhancement over excess. An experience to savour, a pleasure to return to.
            </p>

            <div className="pt-2 sm:pt-4 flex justify-start sm:justify-center">
              <Link
                href="/about"
                className="inline-flex items-center justify-center space-x-2 sm:space-x-3 px-5 sm:px-8 py-3 sm:py-4 bg-transparent border border-amber-600/50 dark:border-amber-500/50 text-amber-900 dark:text-amber-300 hover:bg-amber-500/10 hover:border-amber-500 font-bold text-[11px] sm:text-xs tracking-[0.16em] sm:tracking-[0.25em] uppercase rounded-sm transition-all shadow-[0_0_15px_rgba(212,175,55,0.15)] text-center max-w-full"
              >
                <span className="whitespace-nowrap sm:whitespace-normal">READ THE FULL BRAND STORY</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. MAIN PRODUCT CATALOGUE / SHOP SECTION */}
        <section className="py-12 sm:py-20 lg:py-24 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 w-full">
          <div className="text-center space-y-2.5 sm:space-y-4 mb-8 sm:mb-16">
              <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold">
                <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span>Featured Formulations</span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-zinc-900 dark:text-white tracking-tight">
                The RAWdeoDRIVE™ Collection
              </h2>
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-xl mx-auto font-light">
                Artisanal caffeine-free instant Cophee elixirs and botanical face oils. Handcrafted for supreme sensation, vitality, and physical presence.
              </p>
            </div>

            {/* Adaptive Product Grid: Perfectly Centered for 1, 2, 3 or 4 Formulations */}
            <div
              className={
                catalogueProducts.length === 1
                  ? 'flex justify-center max-w-xs sm:max-w-sm mx-auto'
                  : catalogueProducts.length === 2
                  ? 'grid grid-cols-2 max-w-xl sm:max-w-2xl mx-auto gap-3 sm:gap-6 lg:gap-8'
                  : catalogueProducts.length === 3
                  ? 'grid grid-cols-2 lg:grid-cols-3 max-w-3xl sm:max-w-4xl mx-auto gap-3 sm:gap-6 lg:gap-8'
                  : 'grid grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto gap-3 sm:gap-6 lg:gap-8'
              }
            >
              {catalogueProducts.map((product) => (
                <div key={product.id} className={catalogueProducts.length === 1 ? 'w-full max-w-sm' : 'w-full'}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>

            {/* SHOP MORE Button */}
            <div className="mt-8 sm:mt-16 text-center px-4">
              <Link
                href="/shop"
                className="inline-flex items-center justify-center space-x-2.5 px-6 sm:px-10 py-3 sm:py-4 bg-gold-gradient text-black font-extrabold text-[11px] sm:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase rounded-sm shadow-[0_0_30px_rgba(212,175,55,0.35)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] hover:scale-105 transition-all duration-300 text-center max-w-full"
              >
                <span className="whitespace-nowrap">SHOP MORE FORMULATIONS</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link>
            </div>
        </section>

        {/* 4. PRODUCT SHOWCASE SECTIONS (S3X COPHEE & PRIMUS COPHEE EDITORIALS) */}
        <ProductShowcase />

        {/* 5. VERIFIED CLIENT TESTIMONIALS SECTION */}
        <TestimonialsSection testimonials={testimonials} />

        {/* 6. RAWDEODRIVE JOURNAL / BLOG SECTION (LATEST 4 EDITORIALS) */}
        <BlogSection blogs={blogs} />

        {/* 7. CONCIERGE FREQUENTLY ASKED QUESTIONS (FAQ) SECTION */}
        <FAQSection faqs={faqs} />

        {/* 7. POWERFUL BRAND CALL-TO-ACTION (CTA SECTION) */}
        <section className="relative py-12 sm:py-20 lg:py-24 bg-gradient-to-b dark:from-[#0A0A0E]/90 dark:via-[#111116]/90 dark:to-[#050505] from-[#F5EFEB] via-[#EFE7DC] to-[#FAF4EB] border-t border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30 text-center overflow-hidden">
          <div className="absolute inset-0 bg-dark-radial pointer-events-none opacity-80" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-amber-500/10 dark:bg-amber-500/10 bg-amber-400/15 rounded-full blur-[130px] pointer-events-none" />

          <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 z-10">
            <div className="relative w-64 sm:w-96 md:w-[480px] h-24 sm:h-36 md:h-44 mx-auto mb-4 sm:mb-6">
              <Image
                src="/assets/images/white-logo.png"
                alt="RAWdeoDRIVE Luxury Logo"
                fill
                className="object-contain drop-shadow-[0_0_30px_rgba(255,255,255,0.4)] dark:filter-none filter invert contrast-125"
              />
            </div>

            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
              ELEVATE YOUR EVERYDAY RITUAL
            </h2>

            <p className="text-xs sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl mx-auto font-light">
              Join the circle of connoisseurs who refuse to compromise between pleasure, performance, and purity. Savor the art of feeling truly faaabulous.
            </p>

            <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-6 px-4">
              <Link
                href="/shop"
                className="w-full sm:w-auto px-6 sm:px-10 py-3.5 sm:py-4 bg-gold-gradient text-black font-extrabold text-[11px] sm:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase rounded-sm shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:brightness-110 transition-all flex items-center justify-center space-x-2 text-center"
              >
                <span className="whitespace-nowrap">EXPERIENCE THE COLLECTION</span>
                <ArrowRight className="w-4 h-4 flex-shrink-0" />
              </Link>

              <Link
                href="/catalogue"
                className="w-full sm:w-auto px-6 sm:px-8 py-3.5 sm:py-4 bg-transparent border border-zinc-400 dark:border-zinc-700 text-zinc-800 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300 hover:border-amber-500 font-bold text-[11px] sm:text-xs tracking-[0.18em] sm:tracking-[0.25em] uppercase rounded-sm transition-all text-center"
              >
                <span className="whitespace-nowrap">CURATED DISCOVERY</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
