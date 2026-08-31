import prisma from '@/lib/db/prisma';
import dataCache from '@/lib/cache/dataCache';

export interface HeroSlideData {
  id: string;
  title: string;
  subtitle?: string | null;
  tagline?: string | null;
  description?: string | null;
  imageUrl: string;
  mobileImgUrl?: string | null;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText?: string | null;
  secondaryCtaUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface FAQData {
  id: string;
  question: string;
  answer: string;
  category: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface TestimonialData {
  id: string;
  clientName: string;
  clientRole?: string | null;
  location?: string | null;
  rating: number;
  quote: string;
  productTag?: string | null;
  avatarUrl?: string | null;
  isFeatured: boolean;
  isPublished: boolean;
  displayOrder: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

const DEFAULT_HERO_SLIDES: HeroSlideData[] = [
  {
    id: 'slide_1',
    title: 'THE ART OF HEALTH.',
    subtitle: 'RAWdeo Drive™ is a creative health culture.',
    tagline: 'Refinement over restriction. Enhancement over excess.',
    description: 'Beginning with one enduring truth: The greatest luxury is feeling faaabulous in your own body. Every formulation begins with experience—then ingredients.',
    imageUrl: '/assets/images/gold-logo.png',
    ctaText: 'EXPLORE COLLECTION',
    ctaUrl: '/shop',
    secondaryCtaText: 'OUR PHILOSOPHY',
    secondaryCtaUrl: '/about',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'slide_2',
    title: 'S3X COPHEE™',
    subtitle: 'Sensual Botanical Awakening',
    tagline: 'Peak Focus & Deep Recovery',
    description: 'An experience to savour. A pleasure to return to. A quietly bold, exhilarating elevation of everyday intimacy, presence, and full-body vitality.',
    imageUrl: '/assets/images/s3x-cophee.png',
    ctaText: 'SHOP S3X COPHEE',
    ctaUrl: '/products/s3x-cophee',
    secondaryCtaText: 'VIEW DETAILS',
    secondaryCtaUrl: '/products/s3x-cophee',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'slide_3',
    title: 'PRIMUS COPHEE™ (SPC)',
    subtitle: 'Supreme Performance Elixir',
    tagline: '100% Caffeine-Free Instant Tonic',
    description: 'Science provides the structure. Experience provides the meaning. Dual-extracted Cordyceps and adaptogenic masters for unyielding cognitive stamina.',
    imageUrl: '/assets/images/primus.png',
    ctaText: 'SHOP PRIMUS COPHEE',
    ctaUrl: '/products/primus-cophee',
    secondaryCtaText: 'VIEW DETAILS',
    secondaryCtaUrl: '/products/primus-cophee',
    displayOrder: 3,
    isActive: true,
  },
];

const DEFAULT_TESTIMONIALS: TestimonialData[] = [
  {
    id: 'test_1',
    clientName: 'Victoria Sterling',
    clientRole: 'Verified Connoisseur · Aesthetic Director',
    location: 'Beverly Hills, CA',
    rating: 5,
    quote: 'The depth and sensory elevation of S3X COPHEE is utterly intoxicating. Zero jitter, pure euphoric presence. My morning ritual has completely transformed from a rushed routine into a daily sanctuary of exquisite vitality.',
    productTag: 'S3X COPHEE™',
    avatarUrl: '/assets/images/lips-red-right.png',
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
  },
  {
    id: 'test_2',
    clientName: 'Marcus Thornwood',
    clientRole: 'Managing Partner & Executive Architect',
    location: 'Manhattan, NY',
    rating: 5,
    quote: 'PRIMUS COPHEE delivers unyielding cognitive clarity and stamina throughout 14-hour strategic sessions without the inevitable afternoon caffeine crash. The dual-extracted Cordyceps profile is unmatched in modern functional nutrition.',
    productTag: 'PRIMUS COPHEE™ (SPC)',
    avatarUrl: '/assets/products/primus.png',
    isFeatured: true,
    isPublished: true,
    displayOrder: 2,
  },
  {
    id: 'test_3',
    clientName: 'Elena Rostova',
    clientRole: 'Somatic Practitioner & Holistic Healer',
    location: 'Miami Beach, FL',
    rating: 5,
    quote: 'Raw Radiance Facial Elixir and Sovereign Beard Nectar are pure botanical poetry. The absorption is instantaneous, leaving the skin glowing with an unmistakable vitality. The standard of purity here is peerless.',
    productTag: 'RAW RADIANCE ELIXIR',
    avatarUrl: '/assets/products/facefully.png',
    isFeatured: true,
    isPublished: true,
    displayOrder: 3,
  },
  {
    id: 'test_4',
    clientName: 'Dr. Julian Vance',
    clientRole: 'Biochemical Researcher & Wellness Advisor',
    location: 'Aspen, CO',
    rating: 5,
    quote: 'Having reviewed their third-party HPLC Certificates of Analysis, the extraction purity of RAWdeoDRIVE formulations is gold-standard. It represents the pinnacle of clean, caffeine-free performance elixirs.',
    productTag: 'CURATED COLLECTION',
    avatarUrl: '/assets/images/s3x-cophee.png',
    isFeatured: true,
    isPublished: true,
    displayOrder: 4,
  },
];

const DEFAULT_FAQS: FAQData[] = [
  {
    id: 'faq_1',
    question: 'What makes RAWdeoDRIVE™ Cophee 100% caffeine-free?',
    answer: 'Unlike traditional coffee or decaf blends that undergo chemical decaffeination, RAWdeoDRIVE™ Cophee formulations (S3X COPHEE & PRIMUS COPHEE) are handcrafted from naturally caffeine-free, wildcrafted botanical roots, adaptogenic herbs, and dual-extracted functional mushrooms. They provide pure, jitter-free energy and cellular vitality without stimulants.',
    category: 'Formulations',
    displayOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq_2',
    question: 'How do I prepare the daily Cophee ritual?',
    answer: 'Whisk or stir 1 level scoop (approx. 5g) into 8–10 oz of hot water, steamed artisanal oat milk, or your favorite dairy alternative. For supreme indulgence, blend with a touch of raw honey or grass-fed ghee for an ultra-creamy, velvety elixir.',
    category: 'Botanicals & Ritual',
    displayOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq_3',
    question: 'Are your formulations third-party lab tested for purity?',
    answer: 'Yes, unequivocally. Every individual batch undergoes comprehensive third-party HPLC laboratory assay testing for potency, heavy metals, microbial safety, and solvent purity. You can inspect the verified Certificate of Analysis (COA) directly on each product detail page or in our Lab Reports portal.',
    category: 'Quality & Testing',
    displayOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq_4',
    question: 'What is your shipping and delivery timeline in the United States?',
    answer: 'We fulfill and dispatch orders from our temperature-controlled domestic facility within 24–48 business hours via insured USPS / UPS Priority delivery (typically 3–5 business days in transit). Complimentary priority shipping is included on qualifying luxury orders.',
    category: 'Orders & Shipping',
    displayOrder: 4,
    isPublished: true,
  },
  {
    id: 'faq_5',
    question: 'Can I consume S3X COPHEE™ and PRIMUS COPHEE™ on the same day?',
    answer: 'Absolutely. Many clients enjoy PRIMUS COPHEE™ in the morning for sustained focus and cognitive endurance, and savor S3X COPHEE™ in the afternoon or evening to unwind into physical presence, intimacy, and full-body vitality.',
    category: 'Formulations',
    displayOrder: 5,
    isPublished: true,
  },
  {
    id: 'faq_6',
    question: 'What is your return and satisfaction guarantee?',
    answer: 'We take immense pride in the uncompromising craftsmanship of our formulations. If you are not completely enchanted by your experience, our private concierge team will resolve your request promptly in accordance with our Concierge Guarantee and Refund Policy.',
    category: 'General',
    displayOrder: 6,
    isPublished: true,
  },
];

export class CMSService {
  // ==========================================
  // HERO SLIDES
  // ==========================================
  static async getHeroSlides(): Promise<HeroSlideData[]> {
    return await dataCache.getOrFetch('cms_hero_slides_published', async () => {
      try {
        const slides = await prisma.heroSlide.findMany({
          where: { isActive: true },
          orderBy: { displayOrder: 'asc' },
        });

        if (slides.length > 0) {
          return slides.map((s) => ({
            id: s.id,
            title: s.title,
            subtitle: s.subtitle,
            tagline: s.tagline,
            description: s.description,
            imageUrl: s.imageUrl,
            mobileImgUrl: s.mobileImgUrl,
            ctaText: s.ctaText,
            ctaUrl: s.ctaUrl,
            secondaryCtaText: s.secondaryCtaText,
            secondaryCtaUrl: s.secondaryCtaUrl,
            displayOrder: s.displayOrder,
            isActive: s.isActive,
          }));
        }

        // Auto-bootstrap defaults to MySQL if table is empty
        for (const defaultSlide of DEFAULT_HERO_SLIDES) {
          await prisma.heroSlide.upsert({
            where: { id: defaultSlide.id },
            update: defaultSlide,
            create: defaultSlide,
          });
        }

        return DEFAULT_HERO_SLIDES;
      } catch (err) {
        console.warn('[CMSService] HeroSlides query failed, returning defaults:', err);
        return DEFAULT_HERO_SLIDES;
      }
    }, 120 * 1000);
  }

  static async getAllHeroSlides(): Promise<HeroSlideData[]> {
    try {
      let slides = await prisma.heroSlide.findMany({
        orderBy: { displayOrder: 'asc' },
      });

      if (slides.length === 0) {
        for (const defaultSlide of DEFAULT_HERO_SLIDES) {
          await prisma.heroSlide.upsert({
            where: { id: defaultSlide.id },
            update: defaultSlide,
            create: defaultSlide,
          });
        }
        slides = await prisma.heroSlide.findMany({
          orderBy: { displayOrder: 'asc' },
        });
      }

      return slides.map((s) => ({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        tagline: s.tagline,
        description: s.description,
        imageUrl: s.imageUrl,
        mobileImgUrl: s.mobileImgUrl,
        ctaText: s.ctaText,
        ctaUrl: s.ctaUrl,
        secondaryCtaText: s.secondaryCtaText,
        secondaryCtaUrl: s.secondaryCtaUrl,
        displayOrder: s.displayOrder,
        isActive: s.isActive,
      }));
    } catch (err) {
      console.warn('[CMSService] Error fetching all slides:', err);
      return DEFAULT_HERO_SLIDES;
    }
  }

  static async saveHeroSlide(slideData: Partial<HeroSlideData> & { id?: string }) {
    dataCache.invalidate('cms');
    const finalImageUrl = (slideData.imageUrl || '/assets/images/gold-logo.png').trim();

    if (slideData.id) {
      const existing = await prisma.heroSlide.findUnique({
        where: { id: slideData.id },
      });

      if (existing) {
        const result = await prisma.heroSlide.update({
          where: { id: slideData.id },
          data: {
            title: slideData.title !== undefined ? slideData.title : existing.title,
            subtitle: slideData.subtitle !== undefined ? slideData.subtitle : existing.subtitle,
            tagline: slideData.tagline !== undefined ? slideData.tagline : existing.tagline,
            description: slideData.description !== undefined ? slideData.description : existing.description,
            imageUrl: finalImageUrl,
            mobileImgUrl: slideData.mobileImgUrl !== undefined ? slideData.mobileImgUrl : existing.mobileImgUrl,
            ctaText: slideData.ctaText || existing.ctaText || 'SHOP NOW',
            ctaUrl: slideData.ctaUrl || existing.ctaUrl || '/shop',
            secondaryCtaText: slideData.secondaryCtaText !== undefined ? slideData.secondaryCtaText : existing.secondaryCtaText,
            secondaryCtaUrl: slideData.secondaryCtaUrl !== undefined ? slideData.secondaryCtaUrl : existing.secondaryCtaUrl,
            displayOrder: slideData.displayOrder !== undefined ? Number(slideData.displayOrder) : existing.displayOrder,
            isActive: slideData.isActive !== undefined ? Boolean(slideData.isActive) : existing.isActive,
          },
        });
        dataCache.invalidate('cms');
        return result;
      }
    }

    const result = await prisma.heroSlide.create({
      data: {
        ...(slideData.id ? { id: slideData.id } : {}),
        title: slideData.title || 'RAWdeoDRIVE™',
        subtitle: slideData.subtitle || '',
        tagline: slideData.tagline || '',
        description: slideData.description || '',
        imageUrl: finalImageUrl,
        mobileImgUrl: slideData.mobileImgUrl || null,
        ctaText: slideData.ctaText || 'SHOP NOW',
        ctaUrl: slideData.ctaUrl || '/shop',
        secondaryCtaText: slideData.secondaryCtaText || null,
        secondaryCtaUrl: slideData.secondaryCtaUrl || null,
        displayOrder: slideData.displayOrder !== undefined ? Number(slideData.displayOrder) : 0,
        isActive: slideData.isActive !== undefined ? Boolean(slideData.isActive) : true,
      },
    });
    dataCache.invalidate('cms');
    return result;
  }

  static async deleteHeroSlide(id: string) {
    dataCache.invalidate('cms');
    return await prisma.heroSlide.delete({
      where: { id },
    });
  }

  // ==========================================
  // TESTIMONIALS
  // ==========================================
  static async getTestimonials(): Promise<TestimonialData[]> {
    return await dataCache.getOrFetch('cms_testimonials_published', async () => {
      try {
        const items = await prisma.testimonial.findMany({
          where: { isPublished: true },
          orderBy: { displayOrder: 'asc' },
        });

        if (items.length > 0) {
          return items;
        }

        // Bootstrap default testimonials
        for (const item of DEFAULT_TESTIMONIALS) {
          await prisma.testimonial.upsert({
            where: { id: item.id },
            update: item,
            create: item,
          });
        }

        return DEFAULT_TESTIMONIALS;
      } catch (err) {
        console.warn('[CMSService] Testimonials query failed, returning defaults:', err);
        return DEFAULT_TESTIMONIALS;
      }
    }, 120 * 1000);
  }

  static async getAllTestimonials(): Promise<TestimonialData[]> {
    try {
      let items = await prisma.testimonial.findMany({
        orderBy: { displayOrder: 'asc' },
      });

      if (items.length === 0) {
        for (const item of DEFAULT_TESTIMONIALS) {
          await prisma.testimonial.upsert({
            where: { id: item.id },
            update: item,
            create: item,
          });
        }
        items = await prisma.testimonial.findMany({
          orderBy: { displayOrder: 'asc' },
        });
      }

      return items;
    } catch (err) {
      console.warn('[CMSService] Error fetching all testimonials:', err);
      return DEFAULT_TESTIMONIALS;
    }
  }

  static async saveTestimonial(data: Partial<TestimonialData> & { id?: string }) {
    dataCache.invalidate('cms');
    if (data.id) {
      const existing = await prisma.testimonial.findUnique({
        where: { id: data.id },
      });
      if (existing) {
        const result = await prisma.testimonial.update({
          where: { id: data.id },
          data: {
            clientName: data.clientName !== undefined ? data.clientName : existing.clientName,
            clientRole: data.clientRole !== undefined ? data.clientRole : existing.clientRole,
            location: data.location !== undefined ? data.location : existing.location,
            rating: data.rating !== undefined ? Number(data.rating) : existing.rating,
            quote: data.quote !== undefined ? data.quote : existing.quote,
            productTag: data.productTag !== undefined ? data.productTag : existing.productTag,
            avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl : existing.avatarUrl,
            isFeatured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : existing.isFeatured,
            isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : existing.isPublished,
            displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : existing.displayOrder,
          },
        });
        dataCache.invalidate('cms');
        return result;
      }
    }

    const result = await prisma.testimonial.create({
      data: {
        clientName: data.clientName || 'Verified Client',
        clientRole: data.clientRole || 'Verified Connoisseur',
        location: data.location || 'United States',
        rating: data.rating ? Number(data.rating) : 5,
        quote: data.quote || '',
        productTag: data.productTag || 'RAWdeoDRIVE™ Formulation',
        avatarUrl: data.avatarUrl || null,
        isFeatured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : true,
        isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
        displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : 0,
      },
    });
    dataCache.invalidate('cms');
    return result;
  }

  static async deleteTestimonial(id: string) {
    dataCache.invalidate('cms');
    return await prisma.testimonial.delete({
      where: { id },
    });
  }

  // ==========================================
  // FAQS
  // ==========================================
  static async getFAQs(): Promise<FAQData[]> {
    return await dataCache.getOrFetch('cms_faqs_published', async () => {
      try {
        const items = await prisma.fAQ.findMany({
          where: { isPublished: true },
          orderBy: { displayOrder: 'asc' },
        });

        if (items.length > 0) {
          return items;
        }

        // Bootstrap default FAQs
        for (const item of DEFAULT_FAQS) {
          await prisma.fAQ.upsert({
            where: { id: item.id },
            update: item,
            create: item,
          });
        }

        return DEFAULT_FAQS;
      } catch (err) {
        console.warn('[CMSService] FAQs query failed, returning defaults:', err);
        return DEFAULT_FAQS;
      }
    }, 120 * 1000);
  }

  static async getAllFAQs(): Promise<FAQData[]> {
    try {
      let items = await prisma.fAQ.findMany({
        orderBy: { displayOrder: 'asc' },
      });

      if (items.length === 0) {
        for (const item of DEFAULT_FAQS) {
          await prisma.fAQ.upsert({
            where: { id: item.id },
            update: item,
            create: item,
          });
        }
        items = await prisma.fAQ.findMany({
          orderBy: { displayOrder: 'asc' },
        });
      }

      return items;
    } catch (err) {
      console.warn('[CMSService] Error fetching all FAQs:', err);
      return DEFAULT_FAQS;
    }
  }

  static async saveFAQ(data: Partial<FAQData> & { id?: string }) {
    dataCache.invalidate('cms');
    if (data.id) {
      const existing = await prisma.fAQ.findUnique({
        where: { id: data.id },
      });
      if (existing) {
        const result = await prisma.fAQ.update({
          where: { id: data.id },
          data: {
            question: data.question !== undefined ? data.question : existing.question,
            answer: data.answer !== undefined ? data.answer : existing.answer,
            category: data.category !== undefined ? data.category : existing.category,
            displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : existing.displayOrder,
            isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : existing.isPublished,
          },
        });
        dataCache.invalidate('cms');
        return result;
      }
    }

    const result = await prisma.fAQ.create({
      data: {
        question: data.question || 'Frequently Asked Question',
        answer: data.answer || '',
        category: data.category || 'General',
        displayOrder: data.displayOrder !== undefined ? Number(data.displayOrder) : 0,
        isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
      },
    });
    dataCache.invalidate('cms');
    return result;
  }

  static async deleteFAQ(id: string) {
    dataCache.invalidate('cms');
    return await prisma.fAQ.delete({
      where: { id },
    });
  }

  // ==========================================
  // CMS PAGES
  // ==========================================
  static async getPage(slug: string) {
    return await dataCache.getOrFetch(`cms_page_${slug}`, async () => {
      try {
        const page = await prisma.cMSPage.findUnique({
          where: { slug },
          include: { sections: { orderBy: { displayOrder: 'asc' } } },
        });
        if (page) return page;
      } catch {}

      return {
        slug,
        title: slug.toUpperCase().replace(/-/g, ' '),
        content: '',
        sections: [],
      };
    }, 120 * 1000);
  }
}

export default CMSService;
