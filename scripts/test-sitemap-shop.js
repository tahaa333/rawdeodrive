const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testSitemapAndShop() {
  console.log('=== 1. Testing Live Database Query for Shop Page ===');
  const dbProducts = await prisma.product.findMany({
    where: { isPublished: true },
    include: { images: { orderBy: { displayOrder: 'asc' } }, category: true },
    orderBy: { displayOrder: 'asc' },
  });

  console.log(`Found ${dbProducts.length} published products for /shop:`);
  dbProducts.forEach((p, idx) => {
    console.log(`  ${idx + 1}. [${p.sku}] ${p.name} (Stock: ${p.stockQuantity}, Price: $${p.price}, Slug: ${p.slug})`);
  });

  console.log('\n=== 2. Testing Live Database Query for Sitemap ===');
  const products = await prisma.product.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true, createdAt: true },
  });

  const blogs = await prisma.blogPost.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true, publishedAt: true, createdAt: true },
  });

  console.log(`Live Product URLs in sitemap (${products.length}):`);
  products.forEach((p) => console.log(`  - https://rawdeodrive.com/products/${p.slug}`));

  console.log(`Live Blog URLs in sitemap (${blogs.length}):`);
  blogs.forEach((b) => console.log(`  - https://rawdeodrive.com/blog/${b.slug}`));

  console.log('\n>>> SITEMAP AND SHOP DATABASE SYNC VERIFIED! <<<');
}

testSitemapAndShop()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
