import { prisma } from "../prisma/client";

export const fetchClubs = async () => {
  return prisma.club.findMany({
    include: {
      users: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
        },
      },
    },
  });
};

export const fetchClubById = async (id: number) => {
  return prisma.club.findUnique({
    where: { id },
    include: {
      users: true,
      horses: true,
    },
  });
};

export const createClubRecord = async (payload: any) => {
  const { name, code, address, contactName, contactEmail } = payload;
  return prisma.club.create({
    data: {
      name,
      code,
      address,
      contactName,
      contactEmail,
    },
  });
};
