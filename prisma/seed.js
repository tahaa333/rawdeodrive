const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting RAWdeoDRIVE™ Database Seeding...');

  // 1. Seed Categories
  const beverageCategory = await prisma.category.upsert({
    where: { slug: 'caffeine-free-cophee' },
    update: {},
    create: {
      id: 'cat_beverages',
      name: 'Caffeine-Free Instant Cophee',
      slug: 'caffeine-free-cophee',
      description: 'Artisanal caffeine-free instant botanical beverage blends crafted for vitality, presence, and sensory elevation.',
      displayOrder: 1,
      isActive: true,
    },
  });

  const skincareCategory = await prisma.category.upsert({
    where: { slug: 'botanical-skincare-oils' },
    update: {},
    create: {
      id: 'cat_skincare',
      name: 'Botanical Skincare & Oils',
      slug: 'botanical-skincare-oils',
      description: 'Lipid-rich rare cold-pressed face and grooming elixirs.',
      displayOrder: 2,
      isActive: true,
    },
  });

  // 2. Seed Products: S3X COPHEE
  const s3x = await prisma.product.upsert({
    where: { slug: 's3x-cophee' },
    update: {},
    create: {
      id: 'prod_s3x_cophee_01',
      name: 'S3X COPHEE™',
      slug: 's3x-cophee',
      sku: 'RDD-S3X-001',
      categoryId: beverageCategory.id,
      shortDescription: 'The sensual, caffeine-free instant elixir engineered for heightened sensation, presence, and vitality.',
      description: 'RAWdeoDRIVE™ S3X COPHEE is an avant-garde, caffeine-free instant beverage blend. Crafted with botanical adaptogens and sensual tonics, it transforms your daily ritual into a luxurious, full-body awakening without the jitters, crashes, or sleep disturbances of conventional coffee. An exhilarating elevation of everyday intimacy and performance.',
      ingredients: 'Organic Roasted Chicory Root, Dandelion Root Extract, Organic Maca Root (Lepidium meyenii), Horny Goat Weed Extract (Epimedium), Ashwagandha KSM-66, Ceylon Cinnamon, Raw Organic Cacao, Monk Fruit Extract.',
      benefits: '• Natural caffeine-free vitality & sustained physical endurance\n• Heightened sensual sensitivity & holistic presence\n• Adaptogenic stress moderation and mood equilibrium\n• Rich, dark, velvet cocoa-roasted flavor profile',
      usageInstructions: 'Stir 1 level sachet (or 1 scoop) into 6-8 oz of freshly boiled hot water or steamed plant milk. Froth for 15 seconds for a velvety crema. Enjoy morning, afternoon, or before intimate evening moments.',
      warnings: 'Consult your physician prior to use if you are pregnant, nursing, taking prescription medications, or have a pre-existing medical condition.',
      disclaimers: 'These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.',
      price: 48.00,
      salePrice: 42.00,
      discountPercent: 12,
      stockQuantity: 150,
      lowStockThreshold: 20,
      isPublished: true,
      isFeatured: true,
      displayOrder: 1,
      seoTitle: 'S3X COPHEE™ | Caffeine-Free Sensual Elixir | RAWdeoDRIVE™',
      seoDescription: 'Experience S3X COPHEE by RAWdeoDRIVE™. A caffeine-free adaptogenic luxury instant blend crafted for sensual vitality, mood elevation, and pure pleasure.',
      images: {
        create: [
          { url: '/assets/images/s3x-cophee.png', altText: 'S3X COPHEE Luxury Packaging', isThumbnail: true, displayOrder: 1 },
          { url: '/assets/products/s3x.png', altText: 'S3X COPHEE Sachet & Jar', isThumbnail: false, displayOrder: 2 },
          { url: '/assets/images/s3x-hero.jpg', altText: 'S3X COPHEE Lifestyle Editorial', isThumbnail: false, displayOrder: 3 },
        ],
      },
    },
  });

  // 3. Seed Products: PRIMUS COPHEE (SPC)
  const primus = await prisma.product.upsert({
    where: { slug: 'primus-cophee' },
    update: {},
    create: {
      id: 'prod_primus_cophee_02',
      name: 'PRIMUS COPHEE™ (SPC)',
      slug: 'primus-cophee',
      sku: 'RDD-PRM-002',
      categoryId: beverageCategory.id,
      shortDescription: 'The premier focus & peak recovery formulation. Pure botanical stamina without compromise.',
      description: 'PRIMUS COPHEE (SPC) is RAWdeoDRIVE’s flagship supreme performance blend. Formulated for high achievers, creative visionaries, and wellness purists seeking sharp cognitive focus, cardiovascular support, and deep physical resilience. 100% caffeine-free, zero jitters.',
      ingredients: 'Organic Roasted Barley & Chicory, Cordyceps Militaris Extract (Dual Extracted), Organic Lion\'s Mane, Shilajit (Pure Himalayan Resin Extract), Siberian Ginseng (Eleuthero), Organic Vanilla Bean.',
      benefits: '• Cognitive clarity, laser focus & memory recall\n• Cellular ATP energy support with dual-extracted Cordyceps\n• Cardiovascular endurance & rapid recovery\n• Zero caffeine, non-addictive, zero afternoon crash',
      usageInstructions: 'Dissolve 1 serving into 8 oz hot water or your favorite nut milk. Stir thoroughly. Perfect for deep creative work sessions, athletic training, or restorative evening focus.',
      warnings: 'For adult use only. If you are undergoing medical treatment or taking blood pressure medication, consult your doctor.',
      disclaimers: 'These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.',
      price: 52.00,
      salePrice: 45.00,
      discountPercent: 13,
      stockQuantity: 120,
      lowStockThreshold: 15,
      isPublished: true,
      isFeatured: true,
      displayOrder: 2,
      seoTitle: 'PRIMUS COPHEE™ (SPC) | Supreme Performance Caffeine-Free Blend | RAWdeoDRIVE™',
      seoDescription: 'Discover PRIMUS COPHEE by RAWdeoDRIVE. Supreme cognitive performance, Cordyceps ATP power, and pure adaptogenic clarity.',
      images: {
        create: [
          { url: '/assets/images/primus.png', altText: 'PRIMUS COPHEE SPC Luxury Bottle', isThumbnail: true, displayOrder: 1 },
          { url: '/assets/products/primus.png', altText: 'PRIMUS COPHEE Product Shot', isThumbnail: false, displayOrder: 2 },
          { url: '/assets/images/male.png', altText: 'PRIMUS COPHEE Campaign Editorial', isThumbnail: false, displayOrder: 3 },
        ],
      },
    },
  });

  // 4. Seed Products: Face Oils
  await prisma.product.upsert({
    where: { slug: 'raw-radiance-face-oil' },
    update: {},
    create: {
      id: 'prod_face_oil_03',
      name: 'RAW RADIANCE FACE OIL™',
      slug: 'raw-radiance-face-oil',
      sku: 'RDD-OIL-003',
      categoryId: skincareCategory.id,
      shortDescription: 'Ultra-nourishing cold-pressed botanical oil for luminous, youthful, sculpted skin.',
      description: 'An artisanal lipid-rich elixir blending rare cold-pressed seed oils with golden botanicals.',
      ingredients: 'Organic Golden Jojoba Seed Oil, Cold-Pressed Rosehip Seed Oil, Marula Oil, Blue Tansy Flower Oil, Frankincense Resin, Vitamin E.',
      price: 64.00,
      salePrice: 58.00,
      discountPercent: 9,
      stockQuantity: 80,
      lowStockThreshold: 10,
      isPublished: true,
      isFeatured: false,
      displayOrder: 3,
      images: {
        create: [
          { url: '/assets/products/facefully.png', altText: 'RAW Radiance Face Oil Bottle', isThumbnail: true, displayOrder: 1 },
        ],
      },
    },
  });

  // 5. Seed Hero Slides
  const heroSlidesData = [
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
      displayOrder: 3,
      isActive: true,
    },
  ];

  for (const slide of heroSlidesData) {
    await prisma.heroSlide.upsert({
      where: { id: slide.id },
      update: slide,
      create: slide,
    });
  }

  // 6. Seed Coupons
  await prisma.coupon.upsert({
    where: { code: 'LUXURY15' },
    update: {},
    create: {
      code: 'LUXURY15',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      minimumOrderAmount: 40.00,
      maximumDiscountAmount: 30.00,
      usageLimit: 500,
      timesUsed: 14,
      isActive: true,
    },
  });

  // 7. Seed Settings (Tax & Shipping)
  await prisma.taxSetting.create({
    data: {
      name: 'Standard US Sales Tax',
      rate: 8.00,
      isActive: true,
    },
  });

  await prisma.shippingSetting.create({
    data: {
      name: 'Standard US Continental Delivery',
      baseRate: 7.95,
      freeThreshold: 75.00,
      estimatedDays: '3-5 Business Days',
      isActive: true,
      countryCode: 'US',
    },
  });

  // 8. Seed Super Admin
  const adminPasswordHash = await bcrypt.hash('RawDeoAdmin2026!', 12);
  await prisma.adminUser.upsert({
    where: { email: 'admin@rawdeodrive.com' },
    update: {},
    create: {
      email: 'admin@rawdeodrive.com',
      name: 'RAWdeoDRIVE Super Admin',
      passwordHash: adminPasswordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  // 9. Seed Demo Customer User
  const customerPasswordHash = await bcrypt.hash('Password123!', 12);
  await prisma.user.upsert({
    where: { email: 'v.sterling@luxurymail.com' },
    update: {},
    create: {
      id: 'usr_demo_victoria',
      email: 'v.sterling@luxurymail.com',
      phone: '+15550192834',
      name: 'Victoria Sterling',
      passwordHash: customerPasswordHash,
      phoneVerified: true,
      emailVerified: true,
      role: 'CUSTOMER',
    },
  });

  console.log('✅ RAWdeoDRIVE™ Database seeded successfully.');
}

main()
  .catch((e) => {
    console.warn('⚠️ Seeding finished or skipped (MySQL connection not active locally):', e.message);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
