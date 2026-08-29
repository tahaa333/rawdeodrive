const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runTest() {
  console.log('--- 1. Testing Live Database Blog Fetch ---');
  const allBlogs = await prisma.blogPost.findMany({
    orderBy: { displayOrder: 'asc' },
  });
  console.log(`Found ${allBlogs.length} blogs in MySQL.`);
  allBlogs.forEach((b) => {
    console.log(`- [${b.id}] ${b.title} (slug: ${b.slug}, published: ${b.isPublished}, category: ${b.category})`);
  });

  console.log('\n--- 2. Testing Blog Content & SEO Update ---');
  const firstBlog = allBlogs[0];
  const updatedHeadline = firstBlog.title + ' [UPDATED TEST]';
  const updatedMetaDesc = 'Updated meta description testing live SEO changes on MySQL database.';

  const updated = await prisma.blogPost.update({
    where: { id: firstBlog.id },
    data: {
      title: updatedHeadline,
      metaDescription: updatedMetaDesc,
    },
  });
  console.log(`Successfully updated blog ${firstBlog.id}:`);
  console.log(`  New Title: ${updated.title}`);
  console.log(`  New Meta Description: ${updated.metaDescription}`);

  console.log('\n--- 3. Reverting Test Update ---');
  await prisma.blogPost.update({
    where: { id: firstBlog.id },
    data: {
      title: firstBlog.title,
      metaDescription: firstBlog.metaDescription,
    },
  });
  console.log('Successfully reverted test update in MySQL.');

  console.log('\n--- 4. Testing Create New Blog Post ---');
  const testNewBlog = {
    title: 'Automated Test Article: The Future of Botanical Living',
    slug: 'test-future-botanical-living-' + Date.now(),
    excerpt: 'A short lead paragraph testing real-time blog creation in the CMS database.',
    content: '### Real Time Content\n\nThis article was created directly in the MySQL database without hardcoding.',
    heroBanner: '/assets/images/s3x-hero.jpg',
    category: 'Botanical Science',
    authorName: 'RAWdeoDRIVE™ Lab',
    readTimeMinutes: 3,
    isPublished: true,
    isFeatured: false,
    displayOrder: 99,
    metaTitle: 'Automated Test Article | RAWdeoDRIVE™ Journal',
    metaDescription: 'Meta description for automated test article.',
    metaKeywords: 'test, botanical, rawdeodrive',
    canonicalUrl: 'https://rawdeodrive.com/blog/test-article',
    ogImage: '/assets/images/s3x-hero.jpg',
  };

  const created = await prisma.blogPost.create({
    data: testNewBlog,
  });
  console.log(`Created new blog: id=${created.id}, slug=${created.slug}`);

  console.log('\n--- 5. Deleting Test Created Blog ---');
  await prisma.blogPost.delete({
    where: { id: created.id },
  });
  console.log('Deleted test blog from MySQL.');

  console.log('\n>>> ALL DATABASE BLOG CRUD TESTS PASSED SUCCESSFULLY! <<<');
}

runTest()
  .catch((e) => {
    console.error('Test failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
