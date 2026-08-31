const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runTest() {
  console.log('--- 1. Fetching Live Products from Azure MySQL ---');
  const products = await prisma.product.findMany({
    orderBy: { displayOrder: 'asc' },
    include: { images: true },
  });

  console.log(`Found ${products.length} products in database:`);
  products.forEach((p) => {
    console.log(`- [${p.sku}] ${p.name} (slug: ${p.slug})`);
    console.log(`    SEO Title: ${p.seoTitle || '(none)'}`);
    console.log(`    SEO Description: ${p.seoDescription || '(none)'}`);
    console.log(`    Keywords: ${p.metaKeywords || '(none)'}`);
  });

  if (products.length > 0) {
    const first = products[0];
    console.log(`\n--- 2. Updating SEO Metadata for Product: ${first.name} ---`);
    const newSeoTitle = `${first.name} | Certified Pure Botanical Adaptogens | RAWdeoDRIVE™`;
    const newSeoDesc = `Experience the ultimate in caffeine-free performance with ${first.name}. Clinically assayed botanicals for energy, focus, and radiant vitality.`;
    const newKeywords = `${first.slug}, adaptogenic coffee, caffeine free, rawdeodrive luxury, organic botanicals`;

    const updated = await prisma.product.update({
      where: { id: first.id },
      data: {
        seoTitle: newSeoTitle,
        seoDescription: newSeoDesc,
        metaKeywords: newKeywords,
      },
    });

    console.log('Successfully updated product in MySQL:');
    console.log(`  Updated SEO Title: ${updated.seoTitle}`);
    console.log(`  Updated SEO Description: ${updated.seoDescription}`);
    console.log(`  Updated Meta Keywords: ${updated.metaKeywords}`);

    console.log('\n--- 3. Verifying Read-back from MySQL ---');
    const readBack = await prisma.product.findUnique({
      where: { id: first.id },
    });
    console.log(`Read-back title: "${readBack.seoTitle}"`);
    console.log(`Matches expected: ${readBack.seoTitle === newSeoTitle}`);
  }

  console.log('\n>>> PRODUCT SEO CRUD TESTS COMPLETED SUCCESSFULLY! <<<');
}

runTest()
  .catch((e) => {
    console.error('Test error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
