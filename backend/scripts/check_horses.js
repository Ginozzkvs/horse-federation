const { prisma } = require('../prisma/client');

async function main() {
  const horses = await prisma.horse.findMany();
  console.log('horses', horses.length);
  console.log(horses.map((x) => ({ id: x.id, name: x.name, status: x.status })));
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  prisma.$disconnect();
  process.exit(1);
});
