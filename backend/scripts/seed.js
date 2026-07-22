const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const email = 'admin@federation.local';
  const existing = await prisma.user.findUnique({ where: { email } });
  if (!existing) {
    const hashed = await bcrypt.hash('AdminPass123!', 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        firstName: 'Federation',
        lastName: 'Admin',
        role: 'FEDERATION_ADMIN',
      },
    });
    console.log('Created admin user with id:', user.id, 'email:', user.email);
  } else {
    console.log('Admin user already exists:', existing.email);
  }

  const defaultClubCode = 'FED-CLUB-001';
  const existingClub = await prisma.club.findUnique({ where: { code: defaultClubCode } });
  if (!existingClub) {
    const club = await prisma.club.create({
      data: {
        name: 'Federation Club',
        code: defaultClubCode,
        address: 'Federation Headquarters',
        contactName: 'Federation Admin',
        contactEmail: 'admin@federation.local',
      },
    });
    console.log('Created default club with id:', club.id, 'name:', club.name);
  } else {
    console.log('Default club already exists:', existingClub.name);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
