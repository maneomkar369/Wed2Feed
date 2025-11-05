const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // Create a test donor user
  const hashedPassword = await bcrypt.hash('password123', 12);

  const donor = await prisma.user.upsert({
    where: { email: 'donor@test.com' },
    update: {},
    create: {
      name: 'Test Donor',
      email: 'donor@test.com',
      password: hashedPassword,
      role: 'DONOR',
      phone: '+1234567890',
      address: '123 Test Street, Test City',
      latitude: 12.9716,
      longitude: 77.5946,
      verified: true,
    },
  });

  // Create a test NGO user
  const ngo = await prisma.user.upsert({
    where: { email: 'ngo@test.com' },
    update: {},
    create: {
      name: 'Test NGO',
      email: 'ngo@test.com',
      password: hashedPassword,
      role: 'NGO',
      phone: '+1234567891',
      address: '456 NGO Street, NGO City',
      latitude: 12.9716,
      longitude: 77.5946,
      verified: true,
    },
  });

  console.log('Test users created:');
  console.log('Donor:', donor.email);
  console.log('NGO:', ngo.email);
  console.log('Password for both: password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });