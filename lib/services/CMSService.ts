import prisma from '@/lib/db/prisma';
import mockStore, { MockHeroSlide } from '@/lib/db/mockStore';

export class CMSService {
  /**
   * Fetch active Hero Slides for Homepage Carousel
   */
  static async getHeroSlides(): Promise<MockHeroSlide[]> {
    try {
      const slides = await prisma.heroSlide.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' },
      });
      if (slides.length > 0) {
        return slides.map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: s.subtitle || '',
          tagline: s.tagline || '',
          description: s.description || '',
          imageUrl: s.imageUrl,
          ctaText: s.ctaText,
          ctaUrl: s.ctaUrl,
          secondaryCtaText: s.secondaryCtaText || undefined,
          secondaryCtaUrl: s.secondaryCtaUrl || undefined,
          displayOrder: s.displayOrder,
          isActive: s.isActive,
        }));
      }
    } catch {}

    return mockStore.heroSlides.filter((s) => s.isActive);
  }

  /**
   * Fetch all Hero slides for Admin management
   */
  static async getAllHeroSlides(): Promise<MockHeroSlide[]> {
    try {
      const slides = await prisma.heroSlide.findMany({
        orderBy: { displayOrder: 'asc' },
      });
      if (slides.length > 0) {
        return slides as any;
      }
    } catch {}

    return mockStore.heroSlides;
  }

  /**
   * Save or update a hero slide
   */
  static async saveHeroSlide(slideData: Partial<MockHeroSlide> & { id?: string }) {
    try {
      if (slideData.id && slideData.id.startsWith('slide_') === false) {
        return await prisma.heroSlide.update({
          where: { id: slideData.id },
          data: {
            title: slideData.title,
            subtitle: slideData.subtitle,
            tagline: slideData.tagline,
            description: slideData.description,
            imageUrl: slideData.imageUrl,
            ctaText: slideData.ctaText || 'SHOP NOW',
            ctaUrl: slideData.ctaUrl || '/shop',
            displayOrder: slideData.displayOrder || 0,
            isActive: slideData.isActive !== undefined ? slideData.isActive : true,
          },
        });
      } else {
        return await prisma.heroSlide.create({
          data: {
            title: slideData.title || 'RAWdeoDRIVE™',
            subtitle: slideData.subtitle,
            tagline: slideData.tagline,
            description: slideData.description,
            imageUrl: slideData.imageUrl || '/assets/images/hero1.png',
            ctaText: slideData.ctaText || 'SHOP NOW',
            ctaUrl: slideData.ctaUrl || '/shop',
            displayOrder: slideData.displayOrder || 0,
            isActive: true,
          },
        });
      }
    } catch {
      // Memory store fallback
      if (slideData.id) {
        const index = mockStore.heroSlides.findIndex((s) => s.id === slideData.id);
        if (index !== -1) {
          mockStore.heroSlides[index] = { ...mockStore.heroSlides[index], ...(slideData as any) };
          return mockStore.heroSlides[index];
        }
      }
      const newSlide: MockHeroSlide = {
        id: `slide_${Date.now()}`,
        title: slideData.title || 'RAWdeoDRIVE™',
        subtitle: slideData.subtitle || '',
        tagline: slideData.tagline || '',
        description: slideData.description || '',
        imageUrl: slideData.imageUrl || '/assets/images/hero1.png',
        ctaText: slideData.ctaText || 'SHOP NOW',
        ctaUrl: slideData.ctaUrl || '/shop',
        displayOrder: slideData.displayOrder || mockStore.heroSlides.length + 1,
        isActive: true,
      };
      mockStore.heroSlides.push(newSlide);
      return newSlide;
    }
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

    // Default static page contents
    return {
      slug,
      title: slug.toUpperCase().replace(/-/g, ' '),
      content: '',
      sections: [],
    };
  }
}

export default CMSService;
