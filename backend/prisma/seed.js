const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function seed() {
  const adminHash = await bcrypt.hash("AdminPass123!", 10);
  const clubHash = await bcrypt.hash("ClubPass123!", 10);

  const club1 = await prisma.club.upsert({
    where: { code: "FED-HQ" },
    update: {},
    create: { name: "Federation Club", code: "FED-HQ", address: "Federation HQ", contactName: "Admin", contactEmail: "admin@federation.local" },
  });

  const club2 = await prisma.club.upsert({
    where: { code: "RIYADH-EC" },
    update: {},
    create: { name: "Riyadh Equestrian Club", code: "RIYADH-EC", address: "123 King Fahd Road, Riyadh", contactName: "Ali Hassan", contactEmail: "ali@riyadhec.sa" },
  });

  const club3 = await prisma.club.upsert({
    where: { code: "JEDDAH-RC" },
    update: {},
    create: { name: "Jeddah Racing Club", code: "JEDDAH-RC", address: "45 Corniche Road, Jeddah", contactName: "Sara Nasser", contactEmail: "sara@jeddahrc.sa" },
  });

  await prisma.user.upsert({
    where: { email: "admin@federation.local" },
    update: {},
    create: { email: "admin@federation.local", password: adminHash, firstName: "Federation", lastName: "Admin", role: "FEDERATION_ADMIN", clubId: club1.id },
  });

  const u2 = await prisma.user.upsert({
    where: { email: "ali@riyadhec.sa" },
    update: {},
    create: { email: "ali@riyadhec.sa", password: clubHash, firstName: "Ali", lastName: "Hassan", role: "CLUB_USER", clubId: club2.id },
  });

  const u3 = await prisma.user.upsert({
    where: { email: "sara@jeddahrc.sa" },
    update: {},
    create: { email: "sara@jeddahrc.sa", password: clubHash, firstName: "Sara", lastName: "Nasser", role: "CLUB_USER", clubId: club3.id },
  });

  const horses = [
    { microchipId: "MC-001", name: "Desert Storm", breed: "Arabian", gender: "MALE", dateOfBirth: new Date("2018-03-15"), color: "Grey", markings: "White star on forehead", ownerName: "Prince Abdullah Al-Saud", clubId: club2.id, status: "APPROVED", registrationNumber: "REG-2024-100001", submittedById: u2.id, reviewNotes: "All documents verified. Registration approved." },
    { microchipId: "MC-002", name: "Golden Wind", breed: "Thoroughbred", gender: "FEMALE", dateOfBirth: new Date("2020-06-01"), color: "Chestnut", markings: "Four white socks", ownerName: "Fatima Al-Rashid", clubId: club2.id, status: "UNDER_REVIEW", submittedById: u2.id, reviewNotes: null },
    { microchipId: "MC-003", name: "Black Pearl", breed: "Arabian", gender: "MALE", dateOfBirth: new Date("2019-11-22"), color: "Black", markings: "None", ownerName: "Khalid Al-Otaibi", clubId: club3.id, status: "SUBMITTED", submittedById: u3.id, reviewNotes: null },
    { microchipId: "MC-004", name: "Silver Moon", breed: "Warmblood", gender: "FEMALE", dateOfBirth: new Date("2021-02-10"), color: "Grey", markings: "Blaze stripe", ownerName: "Noura Al-Zahrani", clubId: club3.id, status: "REJECTED", submittedById: u3.id, reviewNotes: "Microchip certificate missing. Please resubmit with complete documentation." },
    { microchipId: "MC-005", name: "Thunder Strike", breed: "Quarter Horse", gender: "MALE", dateOfBirth: new Date("2022-08-05"), color: "Bay", markings: "Small white snip on nose", ownerName: "Mohammed Al-Ghamdi", clubId: club2.id, status: "DRAFT", submittedById: null, reviewNotes: null },
  ];

  for (const h of horses) {
    const existing = await prisma.horse.findUnique({ where: { microchipId: h.microchipId } });
    if (existing) { console.log("  Skip (exists): " + h.name); continue; }

    const horse = await prisma.horse.create({
      data: {
        microchipId: h.microchipId,
        name: h.name,
        breed: h.breed,
        gender: h.gender,
        dateOfBirth: h.dateOfBirth,
        color: h.color,
        markings: h.markings,
        ownerName: h.ownerName,
        clubId: h.clubId,
        status: h.status,
        registrationNumber: h.registrationNumber || null,
      },
    });

    if (h.submittedById) {
      await prisma.submission.create({
        data: {
          horseId: horse.id,
          submittedById: h.submittedById,
          status: h.status === "DRAFT" ? "SUBMITTED" : h.status,
          reviewNotes: h.reviewNotes,
          reviewedById: (h.status === "APPROVED" || h.status === "REJECTED") ? 1 : null,
          reviewedAt: (h.status === "APPROVED" || h.status === "REJECTED") ? new Date() : null,
          submittedAt: new Date(),
        },
      });
    }

    console.log("  Created: " + horse.name + " [" + horse.status + "]");
  }

  console.log("");
  console.log("Seed complete.");
  console.log("  admin@federation.local  /  AdminPass123!  (Federation Admin)");
  console.log("  ali@riyadhec.sa         /  ClubPass123!   (Riyadh EC)");
  console.log("  sara@jeddahrc.sa        /  ClubPass123!   (Jeddah RC)");
}

seed()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
