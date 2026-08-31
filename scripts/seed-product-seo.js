const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const productSeoDefaults = {
  's3x-cophee': {
    seoTitle: 'S3X COPHEE™ | Caffeine-Free Sensual Elixir | RAWdeoDRIVE™',
    seoDescription: 'Experience S3X COPHEE by RAWdeoDRIVE™. A caffeine-free adaptogenic luxury instant blend crafted for sensual vitality, mood elevation, and pure pleasure.',
    metaKeywords: 'caffeine free coffee, adaptogenic elixir, S3X cophee, sensual vitality, maca root, ashwagandha, luxury instant coffee, rawdeodrive',
  },
  'primus-cophee': {
    seoTitle: 'PRIMUS COPHEE™ (SPC) | Supreme Performance Caffeine-Free Blend | RAWdeoDRIVE™',
    seoDescription: 'Discover PRIMUS COPHEE by RAWdeoDRIVE. Supreme cognitive performance, Cordyceps ATP power, and pure adaptogenic clarity.',
    metaKeywords: 'primus cophee, supreme performance coffee, cordyceps coffee, shilajit elixir, lions mane focus, caffeine free energy, rawdeodrive',
  },
  'raw-radiance-face-oil': {
    seoTitle: 'RAW Radiance Face Oil™ | Luxury Botanical Skincare | RAWdeoDRIVE™',
    seoDescription: 'Luminescent botanical luxury face oil by RAWdeoDRIVE. Cold-pressed rare oils for supple, sculpted, radiant skin.',
    metaKeywords: 'raw radiance face oil, luxury botanical skincare, organic face oil, cold pressed rosehip, jojoba elixir, luminous skin, rawdeodrive',
  },
  'beardfully': {
    seoTitle: 'BEARDFULLY™ | Luxury Botanical Beard & Jaw Elixir | RAWdeoDRIVE™',
    seoDescription: 'Conditioning botanical grooming oil for beard softness and skin nourishment. Fast-absorbing dry oil with sandalwood and argan by RAWdeoDRIVE.',
    metaKeywords: 'beardfully, luxury beard oil, argan beard grooming, sandalwood beard elixir, natural mens skincare, rawdeodrive',
  },
  'raw-nourish-beard-oil': {
    seoTitle: 'RAW Nourish Beard & Jaw Elixir™ | RAWdeoDRIVE™',
    seoDescription: 'Luxury conditioning beard oil by RAWdeoDRIVE. Pure botanicals for softness, skin health, and subtle fragrance.',
    metaKeywords: 'raw nourish beard oil, luxury beard elixir, argan beard oil, sandalwood beard grooming, natural mens skincare, rawdeodrive',
  },
};

async function main() {
  console.log('Seeding SEO metadata for all products in Azure MySQL...');
  const products = await prisma.product.findMany();

  for (const p of products) {
    const seo = productSeoDefaults[p.slug] || {
      seoTitle: `${p.name} | RAWdeoDRIVE™ Luxury Formulation`,
      seoDescription: p.shortDescription || `${p.name} is an artisanal luxury formulation crafted for pure vitality, clean botanicals, and high-vibration living by RAWdeoDRIVE.`,
      metaKeywords: `${p.name.toLowerCase().replace(/™/g, '')}, ${p.slug}, rawdeodrive, luxury adaptogens, clean wellness elixir, botanical formulation`,
    };

    await prisma.product.update({
      where: { id: p.id },
      data: {
        seoTitle: p.seoTitle || seo.seoTitle,
        seoDescription: p.seoDescription || seo.seoDescription,
        metaKeywords: p.metaKeywords || seo.metaKeywords,
      },
    });
    console.log(`Updated SEO for product: ${p.name} (slug: ${p.slug})`);
  }

  console.log('Finished updating SEO fields for all products.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
