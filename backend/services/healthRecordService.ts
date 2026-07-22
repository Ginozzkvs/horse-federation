import { prisma } from "../prisma/client";

export const fetchHorseHealthRecords = async (horseId: number, role: string, userId: number) => {
  const horse = await prisma.horse.findUnique({
    where: { id: horseId },
    select: { id: true, clubId: true },
  });

  if (!horse) {
    throw new Error("Horse not found.");
  }

  if (role === "FEDERATION_ADMIN") {
    return prisma.healthRecord.findMany({
      where: { horseId },
      orderBy: { date: "desc" },
    });
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { clubId: true },
  });

  if (!user?.clubId || user.clubId !== horse.clubId) {
    throw new Error("You do not have access to this horse's health records.");
  }

  return prisma.healthRecord.findMany({
    where: { horseId },
    orderBy: { date: "desc" },
  });
};

export const createHorseHealthRecord = async (horseId: number, role: string, userId: number, payload: any) => {
  const horse = await prisma.horse.findUnique({
    where: { id: horseId },
    select: { id: true, clubId: true },
  });

  if (!horse) {
    throw new Error("Horse not found.");
  }

  if (role !== "FEDERATION_ADMIN") {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { clubId: true },
    });

    if (!user?.clubId || user.clubId !== horse.clubId) {
      throw new Error("You do not have access to this horse's health records.");
    }
  }

  const { recordType, date, description, veterinarian, attachment } = payload;
  if (!recordType || !date || !description) {
    throw new Error("Record type, date, and description are required.");
  }

  return prisma.healthRecord.create({
    data: {
      horseId,
      recordType,
      date: new Date(date),
      description,
      veterinarian: veterinarian || null,
      attachment: attachment || null,
    },
  });
};
