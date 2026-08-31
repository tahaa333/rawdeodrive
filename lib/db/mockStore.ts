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
  displayOrder?: number;
  images: { id: string; url: string; altText: string; isThumbnail: boolean }[];
  seoTitle: string;
  seoDescription: string;
  metaKeywords?: string;
}

export interface MockBlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  heroBanner: string;
  images?: string[];
  category: string;
  authorName: string;
  authorAvatar?: string;
  readTimeMinutes: number;
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
  publishedAt: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  canonicalUrl?: string;
  ogImage?: string;
  createdAt: string;
  updatedAt: string;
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
      stockQuantity: 100,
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
      metaKeywords: 'caffeine free coffee, adaptogenic elixir, S3X cophee, sensual vitality, maca root, ashwagandha, luxury instant coffee, rawdeodrive',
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
      stockQuantity: 100,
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
      metaKeywords: 'primus cophee, supreme performance coffee, cordyceps coffee, shilajit elixir, lions mane focus, caffeine free energy, rawdeodrive',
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
      stockQuantity: 100,
      lowStockThreshold: 10,
      isPublished: true,
      isFeatured: false,
      images: [
        { id: 'img_oil_1', url: '/assets/products/facefully.png', altText: 'RAW Radiance Face Oil Bottle', isThumbnail: true },
        { id: 'img_oil_2', url: '/assets/images/female.png', altText: 'RAW Radiance Campaign Model', isThumbnail: false },
      ],
      seoTitle: 'RAW Radiance Face Oil™ | Luxury Botanical Skincare | RAWdeoDRIVE™',
      seoDescription: 'Luminescent botanical luxury face oil by RAWdeoDRIVE. Cold-pressed rare oils for supple, sculpted, radiant skin.',
      metaKeywords: 'raw radiance face oil, luxury botanical skincare, organic face oil, cold pressed rosehip, jojoba elixir, luminous skin, rawdeodrive',
    },
    {
      id: 'prod_beard_oil_04',
      name: 'BEARDFULLY',
      slug: 'beardfully',
      sku: 'RDD-NEW-200',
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
      stockQuantity: 100,
      lowStockThreshold: 12,
      isPublished: true,
      isFeatured: false,
      images: [
        { id: 'img_brd_1', url: '/assets/products/beardfully.png', altText: 'BEARDFULLY Luxury Beard Oil', isThumbnail: true },
      ],
      seoTitle: 'BEARDFULLY™ | Luxury Botanical Beard & Jaw Elixir | RAWdeoDRIVE™',
      seoDescription: 'Conditioning botanical grooming oil for beard softness and skin nourishment. Fast-absorbing dry oil with sandalwood and argan by RAWdeoDRIVE.',
      metaKeywords: 'beardfully, luxury beard oil, argan beard grooming, sandalwood beard elixir, natural mens skincare, rawdeodrive',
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

  public coupons: MockCoupon[] = [];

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

  public blogs: MockBlogPost[] = [
    {
      id: 'blog_s3x_botanicals_01',
      title: 'The Science of Sensual Vitality: Why Caffeine-Free Adaptogens Outperform Coffee',
      slug: 'science-of-sensual-vitality-caffeine-free-adaptogens',
      excerpt: 'Discover how roasted chicory root, KSM-66 Ashwagandha, and concentrated Maca root stimulate endocrine health and clean circulation without adrenaline crashes.',
      content: `### The Great Energy Deception

For decades, modern culture has operated under a neurochemical illusion: that caffeine provides energy. In biological reality, caffeine is merely an adenosine receptor antagonist. It borrows tomorrow's vitality to fuel today's stress, forcing the adrenal glands to flood your bloodstream with cortisol and adrenaline.

The inevitable outcome? Mid-afternoon crashes, shallow REM sleep, oxidative stress, and the gradual depletion of sensual presence.

> "The greatest luxury is feeling faaabulous in your own body. You cannot experience pure presence while trembling on artificial stimulants."
> — *RAWdeoDRIVE™ Formulation Manifesto*

---

### The Adaptogenic Alternative

When developing **S3X COPHEE™**, our formulation philosophy began with a singular principle: *Sensation over Stimulation*. Rather than agitating the central nervous system, we selected botanical masters that nourish the hypothalamic-pituitary-adrenal (HPA) axis:

1. **Organic Roasted Chicory & Dandelion Root**: Provides the deep, roasted velvet mouthfeel of dark espresso while prebiotic inulin supports microbiome health and hepatic detoxification.
2. **KSM-66® Ashwagandha**: Clinically demonstrated to reduce serum cortisol levels by up to 27.9%, fostering tranquil confidence and emotional equilibrium.
3. **Gelatinized Black & Red Maca (Lepidium meyenii)**: High-altitude Peruvian adaptogens revered for centuries to enhance nitric oxide synthesis, pelvic circulation, and physical endurance.
4. **Bioactive Horny Goat Weed (Icariin)**: Gently supports microcirculation and peripheral nerve sensitivity for heightened physical intimacy.

---

### Biological Harmony: How Your Body Responds

Unlike caffeine, which constricts cranial blood vessels and induces micro-spasms in peripheral tissues, adaptogenic botanical cophee enhances cellular respiration and nitric oxide bioavailability. 

Within 20 minutes of your first sip, you experience:
* **Grounded Focus**: Clear, alpha-wave mental stillness without jitter or racing heartbeat.
* **Warm Microcirculation**: Enhanced peripheral blood flow that creates a radiant, full-body warmth.
* **Uncompromised Sleep**: Evening restorative cycles remain pristine, allowing deep cellular renewal.

---

### The RAWdeoDRIVE™ Recommendation

Whether savoured in the tranquil quiet of dawn or as an intimate prelude to an evening connection, S3X COPHEE represents the future of creative health. Refinement over restriction. Enhancement over excess.`,
      heroBanner: '/assets/images/s3x-hero.jpg',
      images: [
        '/assets/images/s3x-cophee.png',
        '/assets/images/lips-red-right.png',
        '/assets/images/s3x-hero.jpg',
      ],
      category: 'Botanical Science',
      authorName: 'Dr. Alistair Vance',
      authorAvatar: '/assets/images/goldlogo.png',
      readTimeMinutes: 5,
      isPublished: true,
      isFeatured: true,
      displayOrder: 1,
      publishedAt: '2026-08-25T08:00:00.000Z',
      metaTitle: 'The Science of Sensual Vitality: Caffeine-Free Adaptogens | RAWdeoDRIVE™',
      metaDescription: 'Explore the biochemistry of caffeine-free adaptogenic botanicals. Learn how Maca, KSM-66 Ashwagandha, and Chicory restore sustained energy and sensual vitality.',
      metaKeywords: 'caffeine free coffee, adaptogenic coffee, sensual vitality, S3X cophee, maca root benefits, ashwagandha energy, rawdeodrive journal',
      canonicalUrl: 'https://rawdeodrive.com/blog/science-of-sensual-vitality-caffeine-free-adaptogens',
      ogImage: '/assets/images/s3x-hero.jpg',
      createdAt: '2026-08-25T08:00:00.000Z',
      updatedAt: '2026-08-25T08:00:00.000Z',
    },
    {
      id: 'blog_morning_sanctuary_02',
      title: 'The Morning Sanctuary: Transforming Daily Coffee into a High-Vibration Sensory Ritual',
      slug: 'the-morning-sanctuary-high-vibration-sensory-ritual',
      excerpt: 'How conscious sensory preparation, aroma inhalation, and artisanal plant elixirs ignite neural plasticity and morning presence.',
      content: `### Escaping The Rushed Morning

Most people begin their day in a state of autonomic emergency. An alarm sounds, blue light strikes the retinas, and hot acidic liquid is gulped in haste while scanning notifications. 

This routine conditions your nervous system to perceive dawn as an assault.

At **RAWdeoDRIVE™**, we propose a counter-cultural revolution: **The Morning Sanctuary**. By converting your first beverage into an intentional sensory ritual, you signal to your neurochemistry that your life belongs to you.

---

### The Three Pillars of The Ritual

#### 1. The Olfactory Awakening (Aroma Inhalation)
Before water touches powder, open your jar or sachet. Hold the blend beneath your nose and take three deliberate diaphragmatic breaths. Notice the dark cocoa notes, roasted roots, and warm Ceylon cinnamon. Olfactory receptors have a direct, non-synaptic connection to the limbic brain, instantly calming amygdala reactivity.

#### 2. The Golden Pour & Aeration
* Heat 6 to 8 ounces of mountain spring water or creamy oat/cashew milk to precisely 185°F (85°C).
* Pour over 1 full scoop of **RAWdeoDRIVE™ Cophee**.
* Use a handheld gold frother for 15 seconds. Watch the velvety, micro-bubble golden crema form across the surface.

> "A ritual is not merely a task; it is the intentional elevation of an ordinary moment into a sublime memory."

#### 3. Embodied Savoring
Do not touch a digital screen during the first 10 minutes of your elixir. Sit in natural morning light. Feel the temperature of the ceramic cup against your palms. Allow the velvet mouthfeel and warming botanicals to awaken every cell.

---

### The Neurological Compound Effect

Practicing this sensory pause daily recalibrates dopamine receptor sensitivity. Instead of chasing reactive dopamine spikes throughout your workday, you begin from an unshakeable foundation of grounded luxury.`,
      heroBanner: '/assets/images/s3x-cophee.png',
      images: [
        '/assets/images/s3x-cophee.png',
        '/assets/images/gold-logo.png',
      ],
      category: 'Sensory Rituals',
      authorName: 'Elena Rostova',
      authorAvatar: '/assets/images/goldlogo.png',
      readTimeMinutes: 4,
      isPublished: true,
      isFeatured: true,
      displayOrder: 2,
      publishedAt: '2026-08-20T09:30:00.000Z',
      metaTitle: 'The Morning Sanctuary Ritual: Botanical Mindfulness | RAWdeoDRIVE™',
      metaDescription: 'Transform your morning coffee routine into an intentional sensory sanctuary. Discover the art of conscious elixir preparation and grounding luxury.',
      metaKeywords: 'morning ritual, sensory wellness, mindful coffee, caffeine free ritual, rawdeodrive journal, holistic morning routine',
      canonicalUrl: 'https://rawdeodrive.com/blog/the-morning-sanctuary-high-vibration-sensory-ritual',
      ogImage: '/assets/images/s3x-cophee.png',
      createdAt: '2026-08-20T09:30:00.000Z',
      updatedAt: '2026-08-20T09:30:00.000Z',
    },
    {
      id: 'blog_primus_cordyceps_03',
      title: 'Uncompromising Cognitive Stamina: The Power of Dual-Extracted Cordyceps & Shilajit',
      slug: 'uncompromising-cognitive-stamina-cordyceps-shilajit',
      excerpt: 'An in-depth breakdown of PRIMUS COPHEE™ (SPC) and the mitochondrial ATP pathways that power unyielding mental clarity without cardiovascular strain.',
      content: `### Beyond Jitters: The Architecture of True Stamina

When high-performing leaders, creatives, and athletes seek enhanced endurance, they frequently turn to mega-dosed stimulant energy drinks. Yet stimulants only accelerate biological wear-and-tear while elevating resting heart rate.

**PRIMUS COPHEE™ (Supreme Performance Cophee)** was formulated upon an entirely different paradigm: *Mitochondrial Bio-Efficiency*.

---

### The Power of Cordyceps Militaris (Dual-Extracted)

Cordyceps is legendary in high-altitude Himalayan medicine for its capacity to optimize cellular oxygen uptake ($VO_2$ max) and accelerate ATP (adenosine triphosphate) regeneration.

* **Cordycepin & Adenosine**: Natural bio-compounds that directly support cellular energy cycles without taxing cardiac muscle tissue.
* **Dual-Extraction Technology**: Combining hot-water and ethanol extractions captures both water-soluble beta-glucans and alcohol-soluble triterpenes for maximum bioavailability.

---

### Himalayan Gold Grade Shilajit: Fulvic Mineral Matrix

Deep within the high-altitude rocky crevices of the Himalayas, centuries of decomposed plant matter produce **Shilajit**—nature's richest source of ionic trace minerals and fulvic acid.

> "Fulvic acid acts as a molecular transport vehicle, carrying vital micro-nutrients across cellular membranes directly into the mitochondria."

When paired with Cordyceps in PRIMUS COPHEE, Shilajit provides:
1. **Electrolyte Bio-Availability**: Instant cellular hydration and sustained neuro-electrical firing.
2. **Cognitive Clarity**: Buffers lactic acid buildup during intense cognitive sprints.
3. **Clean Endurance**: 6 to 8 hours of sustained focus without crash, anxiety, or post-work exhaustion.

---

### The Verdict for Connoisseurs

High performance should feel effortless, graceful, and deeply nourishing. With PRIMUS COPHEE, stamina is not forced—it is restored.`,
      heroBanner: '/assets/images/primus.png',
      images: [
        '/assets/images/primus.png',
        '/assets/images/s3x-hero.jpg',
      ],
      category: 'Product Formulations',
      authorName: 'Marcus Thorne',
      authorAvatar: '/assets/images/goldlogo.png',
      readTimeMinutes: 6,
      isPublished: true,
      isFeatured: true,
      displayOrder: 3,
      publishedAt: '2026-08-15T11:00:00.000Z',
      metaTitle: 'Cognitive Stamina & Mitochondrial Power: PRIMUS COPHEE™ | RAWdeoDRIVE™',
      metaDescription: 'Discover how dual-extracted Cordyceps and Himalayan Shilajit in PRIMUS COPHEE optimize mitochondrial ATP, mental clarity, and physical endurance without caffeine.',
      metaKeywords: 'primus cophee, cordyceps stamina, shilajit cognitive benefits, caffeine free performance, mitochondrial energy, rawdeodrive',
      canonicalUrl: 'https://rawdeodrive.com/blog/uncompromising-cognitive-stamina-cordyceps-shilajit',
      ogImage: '/assets/images/primus.png',
      createdAt: '2026-08-15T11:00:00.000Z',
      updatedAt: '2026-08-15T11:00:00.000Z',
    },
    {
      id: 'blog_botanical_lipids_04',
      title: 'The Philosophy of Clean Radiance: Cold-Pressed Botanical Lipid Alchemy for Luminous Skin',
      slug: 'philosophy-clean-radiance-cold-pressed-botanical-lipids',
      excerpt: 'Why synthetic emulsifiers deplete your epidermal barrier, and how biomimetic botanical lipids restore ageless skin elasticity and glow.',
      content: `### The Epidermal Dilemma

Modern luxury skincare is too often dominated by synthetic fillers, silicones, and harsh chemical preservatives that create an artificial cosmetic film while suffocating the skin's natural lipid mantle.

At **RAWdeoDRIVE™**, we believe that what touches your skin is an extension of what nourishes your body.

---

### The Science of Biomimetic Botanical Lipids

The human stratum corneum is composed of a precise matrix of ceramides, cholesterol, and free fatty acids. When you apply **cold-pressed, unrefined botanical oils**, your epidermal cells recognize these lipid chains as biological kin:

* **Sugarcane Squalane**: Mimics human sebum to deliver deep, weightless hydration without clogging pores.
* **Organic Sea Buckthorn Berry (Hippophae rhamnoides)**: Packed with rare Omega-7 (palmitoleic acid) that accelerates skin barrier repair and imparts an instant luminous glow.
* **Rosehip Seed Supercritical Extract**: Rich in bio-retinoids and essential fatty acids that diminish hyperpigmentation and smooth fine lines.
* **Golden Jojoba Esters**: Balances natural sebum production for all skin types, from delicate dry to combination complexion.

---

### The Golden Ritual for Radiant Skin

1. **Cleanse Gently**: Use warm water or an unperfumed lipid cleanser. Leave the skin slightly damp.
2. **Dispense 3 to 4 Drops**: Warm the botanical elixir between clean palms to activate the volatile aromatics.
3. **Press, Do Not Rub**: Gently press into the face, neck, and décolletage using upward drainage strokes.
4. **Breathe Deeply**: Inhale the subtle, earthy botanical notes of pure nature.

---

### True Glow from Within and Without

When internal adaptogenic nourishment from our Cophee rituals meets external botanical lipid hydration, your body achieves complete cellular radiance. Feeling faaabulous is no longer an aspiration—it is your permanent state of being.`,
      heroBanner: '/assets/products/facefully.png',
      images: [
        '/assets/products/facefully.png',
        '/assets/products/beardfully.png',
      ],
      category: 'Health Culture',
      authorName: 'Genevieve Dubois',
      authorAvatar: '/assets/images/goldlogo.png',
      readTimeMinutes: 4,
      isPublished: true,
      isFeatured: true,
      displayOrder: 4,
      publishedAt: '2026-08-10T14:00:00.000Z',
      metaTitle: 'The Philosophy of Clean Radiance: Botanical Lipid Alchemy | RAWdeoDRIVE™',
      metaDescription: 'Learn how cold-pressed botanical lipids like Sea Buckthorn and Squalane restore skin elasticity, barrier health, and ageless radiance naturally.',
      metaKeywords: 'botanical face oil, clean radiance, squalane oil benefits, sea buckthorn skincare, luxury organic skincare, rawdeodrive journal',
      canonicalUrl: 'https://rawdeodrive.com/blog/philosophy-clean-radiance-cold-pressed-botanical-lipids',
      ogImage: '/assets/products/facefully.png',
      createdAt: '2026-08-10T14:00:00.000Z',
      updatedAt: '2026-08-10T14:00:00.000Z',
    },
  ];
}

export const mockStore = new MemoryStore();
export default mockStore;
