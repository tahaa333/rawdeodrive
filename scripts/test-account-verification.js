const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testUserSchema() {
  console.log('=== Checking Users in Azure MySQL ===');
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      emailVerified: true,
      phoneVerified: true,
      role: true,
    },
    take: 5,
  });

  console.log(`Found ${users.length} users:`);
  users.forEach((u) => {
    console.log(`  - [${u.id}] ${u.name} | Email: ${u.email} (verified: ${u.emailVerified}) | Phone: ${u.phone} (verified: ${u.phoneVerified})`);
  });
}

testUserSchema()
  .catch((e) => console.error('Error:', e))
  .finally(async () => {
    await prisma.$disconnect();
  });
