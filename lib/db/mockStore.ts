export interface MockProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  description: string;
  ingredients: string;
  benefits: string;
  usageInstructions: string;
  warnings: string;
  disclaimers: string;
  price: number;
  salePrice?: number;
  discountPercent?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  isPublished: boolean;
  isFeatured: boolean;
  images: { id: string; url: string; altText: string; isThumbnail: boolean }[];
  seoTitle: string;
  seoDescription: string;
}

export interface MockHeroSlide {
  id: string;
  title: string;
  subtitle: string;
  tagline?: string;
  description: string;
  imageUrl: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText?: string;
  secondaryCtaUrl?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface MockCoupon {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  timesUsed: number;
  isActive: boolean;
}

export interface MockOrder {
  id: string;
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  customerPhone: string;
  customerName: string;
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  shippingAmount: number;
  totalAmount: number;
  orderStatus: string;
  paymentStatus: string;
  shipmentStatus: string;
  couponCode?: string;
  shippingAddress: any;
  items: any[];
  shipments: any[];
  createdAt: string;
}

class MemoryStore {
  public products: MockProduct[] = [
    {
      id: 'prod_s3x_cophee_01',
      name: 'S3X COPHEE™',
      slug: 's3x-cophee',
      sku: 'RDD-S3X-001',
      categoryId: 'cat_beverages',
      categoryName: 'Caffeine-Free Instant Cophee',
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
      images: [
        { id: 'img_s3x_1', url: '/assets/images/s3x-cophee.png', altText: 'S3X COPHEE Luxury Packaging', isThumbnail: true },
        { id: 'img_s3x_2', url: '/assets/products/s3x.png', altText: 'S3X COPHEE Sachet & Jar', isThumbnail: false },
        { id: 'img_s3x_3', url: '/assets/images/s3x-hero.jpg', altText: 'S3X COPHEE Lifestyle Editorial', isThumbnail: false },
      ],
      seoTitle: 'S3X COPHEE™ | Caffeine-Free Sensual Elixir | RAWdeoDRIVE™',
      seoDescription: 'Experience S3X COPHEE by RAWdeoDRIVE™. A caffeine-free adaptogenic luxury instant blend crafted for sensual vitality, mood elevation, and pure pleasure.',
    },
    {
      id: 'prod_primus_cophee_02',
      name: 'PRIMUS COPHEE™ (SPC)',
      slug: 'primus-cophee',
      sku: 'RDD-PRM-002',
      categoryId: 'cat_beverages',
      categoryName: 'Caffeine-Free Instant Cophee',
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
      images: [
        { id: 'img_prm_1', url: '/assets/images/primus.png', altText: 'PRIMUS COPHEE SPC Luxury Bottle', isThumbnail: true },
        { id: 'img_prm_2', url: '/assets/products/primus.png', altText: 'PRIMUS COPHEE Product Shot', isThumbnail: false },
        { id: 'img_prm_3', url: '/assets/images/male.png', altText: 'PRIMUS COPHEE Campaign Editorial', isThumbnail: false },
      ],
      seoTitle: 'PRIMUS COPHEE™ (SPC) | Supreme Performance Caffeine-Free Blend | RAWdeoDRIVE™',
      seoDescription: 'Discover PRIMUS COPHEE by RAWdeoDRIVE. Supreme cognitive performance, Cordyceps ATP power, and pure adaptogenic clarity.',
    },
    {
      id: 'prod_face_oil_03',
      name: 'RAW RADIANCE FACE OIL™',
      slug: 'raw-radiance-face-oil',
      sku: 'RDD-OIL-003',
      categoryId: 'cat_skincare',
      categoryName: 'Botanical Skincare & Oils',
      shortDescription: 'Ultra-nourishing cold-pressed botanical oil for luminous, youthful, sculpted skin.',
      description: 'An artisanal lipid-rich elixir blending rare cold-pressed seed oils with golden botanicals. Formulated to restore elasticity, protect against environmental stress, and provide a radiant, dewy finish.',
      ingredients: 'Organic Golden Jojoba Seed Oil, Cold-Pressed Rosehip Seed Oil, Marula Oil, Blue Tansy Flower Oil, Frankincense Resin, Non-GMO Vitamin E.',
      benefits: '• Deep barrier restoration and intense hydration\n• Calms inflammation and redness\n• Leaves skin supple, velvety, and luminescent',
      usageInstructions: 'Warm 3-4 drops between fingertips and gently press into clean face, neck, and décolletage morning and night.',
      warnings: 'For external use only. Patch test prior to first application.',
      disclaimers: 'Formulated with organic botanicals. Store in a cool, dark place away from direct sunlight.',
      price: 64.00,
      salePrice: 58.00,
      discountPercent: 9,
      stockQuantity: 80,
      lowStockThreshold: 10,
      isPublished: true,
      isFeatured: false,
      images: [
        { id: 'img_oil_1', url: '/assets/products/facefully.png', altText: 'RAW Radiance Face Oil Bottle', isThumbnail: true },
        { id: 'img_oil_2', url: '/assets/images/female.png', altText: 'RAW Radiance Campaign Model', isThumbnail: false },
      ],
      seoTitle: 'RAW Radiance Face Oil™ | Luxury Botanical Skincare | RAWdeoDRIVE™',
      seoDescription: 'Luminescent botanical luxury face oil by RAWdeoDRIVE. Cold-pressed rare oils for supple, sculpted, radiant skin.',
    },
    {
      id: 'prod_beard_oil_04',
      name: 'RAW NOURISH BEARD & JAW ELIXIR™',
      slug: 'raw-nourish-beard-oil',
      sku: 'RDD-OIL-004',
      categoryId: 'cat_skincare',
      categoryName: 'Botanical Skincare & Oils',
      shortDescription: 'Conditioning botanical grooming oil for beard softness and skin nourishment.',
      description: 'Engineered for the modern man. A fast-absorbing dry-oil formulation infused with cedarwood, sandalwood, and argan oil to soften coarse facial hair while conditioning the skin underneath.',
      ingredients: 'Organic Moroccan Argan Oil, Sweet Almond Oil, Golden Jojoba Oil, Cedarwood Atlas, Sandalwood Essential Oil, Vitamin E.',
      benefits: '• Softens coarse hair without greasy residue\n• Eliminates dryness and beard itch\n• Subtle, intoxicating masculine wood notes',
      usageInstructions: 'Dispense 4-6 drops into palms and work thoroughly into beard and skin beneath.',
      warnings: 'For external grooming use only.',
      disclaimers: '100% natural cold-pressed formulation.',
      price: 38.00,
      salePrice: 34.00,
      discountPercent: 10,
      stockQuantity: 95,
      lowStockThreshold: 12,
      isPublished: true,
      isFeatured: false,
      images: [
        { id: 'img_brd_1', url: '/assets/products/beardfully.png', altText: 'RAW Nourish Beard Oil', isThumbnail: true },
      ],
      seoTitle: 'RAW Nourish Beard & Jaw Elixir™ | RAWdeoDRIVE™',
      seoDescription: 'Luxury conditioning beard oil by RAWdeoDRIVE. Pure botanicals for softness, skin health, and subtle fragrance.',
    },
  ];

  public heroSlides: MockHeroSlide[] = [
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

  public coupons: MockCoupon[] = [
    {
      id: 'cpn_luxury15',
      code: 'LUXURY15',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      minimumOrderAmount: 40.00,
      maximumDiscountAmount: 30.00,
      usageLimit: 500,
      timesUsed: 14,
      isActive: true,
    },
    {
      id: 'cpn_rawdeo10',
      code: 'RAWDEO10',
      discountType: 'FIXED',
      discountValue: 10,
      minimumOrderAmount: 50.00,
      usageLimit: 1000,
      timesUsed: 29,
      isActive: true,
    },
    {
      id: 'cpn_welcome20',
      code: 'WELCOME20',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      minimumOrderAmount: 75.00,
      maximumDiscountAmount: 50.00,
      usageLimit: 250,
      timesUsed: 5,
      isActive: true,
    },
  ];

  public settings = {
    taxRate: 8.0, // 8.0% US sales tax default
    shippingBaseRate: 7.95, // $7.95 standard flat rate
    freeShippingThreshold: 75.0, // Free shipping over $75
    currency: 'USD',
    shippingCountry: 'US',
    brandName: 'RAWdeoDRIVE™',
    supportEmail: 'concierge@rawdeodrive.com',
    supportPhone: '+1 (800) 555-RAWDEO',
  };

  public orders: MockOrder[] = [
    {
      id: 'ord_demo_01',
      orderNumber: 'RDD-2026-881920',
      customerName: 'Victoria Sterling',
      customerEmail: 'v.sterling@luxurymail.com',
      customerPhone: '+1 (212) 555-0199',
      subtotal: 90.00,
      discountAmount: 13.50,
      taxAmount: 6.12,
      shippingAmount: 0.00,
      totalAmount: 82.62,
      orderStatus: 'IN_TRANSIT',
      paymentStatus: 'PAID',
      shipmentStatus: 'IN_TRANSIT',
      couponCode: 'LUXURY15',
      shippingAddress: {
        fullName: 'Victoria Sterling',
        addressLine1: '740 Park Avenue',
        city: 'New York',
        state: 'NY',
        zipCode: '10021',
        country: 'US',
      },
      items: [
        {
          id: 'item_1',
          productName: 'S3X COPHEE™',
          sku: 'RDD-S3X-001',
          priceSnapshot: 42.00,
          quantity: 1,
          subtotal: 42.00,
          thumbnailUrl: '/assets/images/s3x-cophee.png',
        },
        {
          id: 'item_2',
          productName: 'PRIMUS COPHEE™ (SPC)',
          sku: 'RDD-PRM-002',
          priceSnapshot: 48.00,
          quantity: 1,
          subtotal: 48.00,
          thumbnailUrl: '/assets/images/primus.png',
        },
      ],
      shipments: [
        {
          courierName: 'UPS Express',
          trackingNumber: '1Z9999999999999999',
          trackingUrl: 'https://www.ups.com/track?tracknum=1Z9999999999999999',
          status: 'IN_TRANSIT',
          events: [
            { status: 'CONFIRMED', description: 'Order verified & payment captured', location: 'RAWdeoDRIVE Concierge', timestamp: '2026-08-20T10:00:00Z' },
            { status: 'PACKED', description: 'Handcrafted luxury packaging prepared', location: 'Fulfillment Center, NY', timestamp: '2026-08-20T14:30:00Z' },
            { status: 'SHIPPED', description: 'Departed facility with UPS Express', location: 'Maspeth, NY', timestamp: '2026-08-21T08:15:00Z' },
            { status: 'IN_TRANSIT', description: 'In transit to local distribution center', location: 'Secaucus, NJ Hub', timestamp: '2026-08-22T04:20:00Z' },
          ],
        },
      ],
      createdAt: '2026-08-20T09:45:00Z',
    },
  ];

  public labReports = [
    {
      id: 'lab_s3x_01',
      title: 'S3X COPHEE™ Adaptogenic Purity & Heavy Metal Screen',
      batchNumber: 'LOT-S3X-2026A',
      productId: 'prod_s3x_cophee_01',
      productName: 'S3X COPHEE™',
      filePath: '/storage/lab-reports/s3x-purity-report.pdf',
      summary: 'Third-party certified laboratory analysis verifying 100% absence of caffeine, synthetic adulterants, and heavy metals. Heavy metals (Lead, Cadmium, Arsenic, Mercury) well below USP limits.',
      testDate: '2026-06-15',
      isPublic: true,
    },
    {
      id: 'lab_primus_02',
      title: 'PRIMUS COPHEE™ (SPC) Cordycepin & Beta-Glucan Assay',
      batchNumber: 'LOT-PRM-2026B',
      productId: 'prod_primus_cophee_02',
      productName: 'PRIMUS COPHEE™ (SPC)',
      filePath: '/storage/lab-reports/primus-cordycepin-assay.pdf',
      summary: 'HPLC testing confirming standardized >30% 1,3-1,6 Beta-D-Glucans and verified Cordycepin concentration for maximum cellular ATP support. Zero residual solvents.',
      testDate: '2026-07-01',
      isPublic: true,
    },
  ];

  public documents = [
    {
      id: 'doc_brand_statement',
      title: 'RAWdeoDRIVE™ Botanical Purity & Quality Manifesto',
      slug: 'botanical-purity-manifesto',
      type: 'CERTIFICATE',
      filePath: '/storage/documents/quality-manifesto.pdf',
      summary: 'Official company documentation outlining sourcing guidelines, organic farming partnerships, and cold-process standards.',
      isPublic: true,
    },
    {
      id: 'doc_brewing_ritual',
      title: 'The Art of the Pour: Cophee Sensory & Brewing Guide',
      slug: 'cophee-brewing-guide',
      type: 'PRODUCT_GUIDE',
      filePath: '/storage/documents/brewing-guide.pdf',
      summary: 'Editorial sommelier guide to preparing S3X and PRIMUS Cophee with water temperatures, artisanal plant milks, and temperature curves.',
      isPublic: true,
    },
  ];

  public auditLogs = [
    {
      id: 'log_01',
      adminUser: 'Owner Admin',
      action: 'SYSTEM_BOOTSTRAP',
      entityType: 'STORE_SETTINGS',
      details: 'Initialized RAWdeoDRIVE luxury store settings, tax rates, and shipping policies.',
      ipAddress: '127.0.0.1',
      timestamp: new Date().toISOString(),
    },
  ];
}

export const mockStore = new MemoryStore();
export default mockStore;
