import prisma from '@/lib/db/prisma';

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
    tagline: '100% Caffeine-Free Instant Tonic',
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
    tagline: 'Peak Focus & Deep Recovery',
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

export class CMSService {
  /**
   * Fetch active Hero Slides for Homepage Carousel from MySQL
   */
  static async getHeroSlides(): Promise<HeroSlideData[]> {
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
      console.warn('[CMSService] Database query failed, returning defaults:', err);
      return DEFAULT_HERO_SLIDES;
    }
  }

  /**
   * Fetch all Hero slides for Admin management
   */
  static async getAllHeroSlides(): Promise<HeroSlideData[]> {
    try {
      let slides = await prisma.heroSlide.findMany({
        orderBy: { displayOrder: 'asc' },
      });

      if (slides.length === 0) {
        // Auto-seed defaults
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

  /**
   * Save or update a hero slide in MySQL
   */
  static async saveHeroSlide(slideData: Partial<HeroSlideData> & { id?: string }) {
    const finalImageUrl = (slideData.imageUrl || '/assets/images/gold-logo.png').trim();

    if (slideData.id) {
      const existing = await prisma.heroSlide.findUnique({
        where: { id: slideData.id },
      });

      if (existing) {
        return await prisma.heroSlide.update({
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
      }
    }

    // Create new slide
    return await prisma.heroSlide.create({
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
  }

  /**
   * Delete a hero slide
   */
  static async deleteHeroSlide(id: string) {
    return await prisma.heroSlide.delete({
      where: { id },
    });
  }

  /**
   * Fetch CMS Page Content by Slug
   */
  static async getPage(slug: string) {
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
  }
}

export default CMSService;
