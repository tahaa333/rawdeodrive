const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function initAdmin() {
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || 'admin@rawdeodrive.com';
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'RawDeoAdmin2026!';
  const adminName = 'RAWdeoDRIVE Super Admin';

  console.log(`\n============================================================`);
  console.log(`🔐 RAWdeoDRIVE™ Secure Admin Account Provisioning`);
  console.log(`============================================================\n`);

  try {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    const admin = await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash,
        name: adminName,
        role: 'SUPER_ADMIN',
        isActive: true,
      },
      create: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: 'SUPER_ADMIN',
        isActive: true,
      },
    });

    console.log(`✅ Admin Account successfully provisioned:`);
    console.log(`   Email:    ${admin.email}`);
    console.log(`   Role:     ${admin.role}`);
    console.log(`   Password: ${adminPassword} (Hashed with bcrypt rounds=12)`);
    console.log(`\nAccess the secure admin portal at: http://localhost:3000/admin/login\n`);
  } catch (error) {
    console.warn(`⚠️ Prisma connection unavailable (or MySQL not active).`);
    console.log(`   Default development admin account available in Memory Fallback:`);
    console.log(`   Email:    admin@rawdeodrive.com`);
    console.log(`   Password: RawDeoAdmin2026!`);
  } finally {
    await prisma.$disconnect();
  }
}

initAdmin();
