import { prisma } from "../prisma/client";

export const fetchStats = async (role: string, userId: number) => {
  const baseWhere =
    role === "FEDERATION_ADMIN"
      ? {}
      : {
          club: {
            users: {
              some: { id: userId },
            },
          },
        };

  const [total, draft, submitted, underReview, approved, rejected] = await Promise.all([
    prisma.horse.count({ where: baseWhere }),
    prisma.horse.count({ where: { ...baseWhere, status: "DRAFT" } }),
    prisma.horse.count({ where: { ...baseWhere, status: "SUBMITTED" } }),
    prisma.horse.count({ where: { ...baseWhere, status: "UNDER_REVIEW" } }),
    prisma.horse.count({ where: { ...baseWhere, status: "APPROVED" } }),
    prisma.horse.count({ where: { ...baseWhere, status: "REJECTED" } }),
  ]);

  return { total, draft, submitted, underReview, approved, rejected };
};

const generateRegistrationNumber = async (tx: any): Promise<string> => {
  const number = `REG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const exists = await tx.horse.findUnique({ where: { registrationNumber: number } });
  if (exists) {
    return generateRegistrationNumber(tx);
  }
  return number;
};

export const fetchHorses = async (
  role: string,
  userId: number,
  searchTerm = "",
  limit = 20,
  offset = 0
) => {
  const normalizedSearch = searchTerm.trim();
  const whereClause = normalizedSearch
    ? {
        OR: [
          { name: { contains: normalizedSearch } },
          { registrationNumber: { contains: normalizedSearch } },
          { microchipId: { contains: normalizedSearch } },
        ],
      }
    : {};

  const baseWhere =
    role === "FEDERATION_ADMIN"
      ? whereClause
      : {
          ...whereClause,
          club: {
            users: {
              some: {
                id: userId,
              },
            },
          },
        };

  const [horses, total] = await Promise.all([
    prisma.horse.findMany({
      where: baseWhere,
      include: {
        club: true,
        healthRecords: true,
        documents: true,
        submissions: {
          orderBy: { submittedAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.horse.count({ where: baseWhere }),
  ]);

  return { horses, total };
};

export const fetchHorseById = async (id: number) => {
  return prisma.horse.findUnique({
    where: { id },
    include: { club: true, healthRecords: true, documents: true, submissions: true },
  });
};

export const createHorseRecord = async (payload: any) => {
  const {
    microchipId,
    name,
    breed,
    gender,
    dateOfBirth,
    color,
    markings,
    ownerName,
    clubId,
    createdBy,
  } = payload;

  const existing = await prisma.horse.findUnique({ where: { microchipId } });
  if (existing) {
    throw new Error("A horse with this microchip ID already exists.");
  }

  return prisma.horse.create({
    data: {
      microchipId,
      name,
      breed,
      gender,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      color,
      markings,
      ownerName,
      clubId,
      status: "DRAFT",
    },
  });
};

export const updateHorseRecord = async (horseId: number, role: string, userId: number, payload: any) => {
  const horse = await prisma.horse.findUnique({
    where: { id: horseId },
    include: {
      club: {
        include: {
          users: {
            select: {
              id: true,
            },
          },
        },
      },
    },
  });

  if (!horse) {
    throw new Error("Horse not found.");
  }

  if (horse.status !== "DRAFT" && horse.status !== "REJECTED") {
    throw new Error("Only draft or rejected horses can be edited.");
  }

  if (role !== "FEDERATION_ADMIN") {
    const allowed = horse.club?.users?.some((user) => user.id === userId);
    if (!allowed) {
      throw new Error("Unauthorized to edit this horse.");
    }
  }

  const {
    microchipId,
    name,
    breed,
    gender,
    dateOfBirth,
    color,
    markings,
    ownerName,
    clubId,
  } = payload;

  return prisma.horse.update({
    where: { id: horseId },
    data: {
      microchipId,
      name,
      breed,
      gender,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
      color,
      markings,
      ownerName,
      clubId: clubId ? Number(clubId) : horse.clubId,
      status: "DRAFT",
    },
  });
};

export const submitHorseForReview = async (horseId: number, userId: number) => {
  const horse = await prisma.horse.findUnique({ where: { id: horseId } });
  if (!horse) {
    throw new Error("Horse not found.");
  }
  if (horse.status !== "DRAFT" && horse.status !== "REJECTED") {
    throw new Error("Only draft or rejected submissions can be submitted for review.");
  }

  return prisma.$transaction(async (tx) => {
    const updated = await tx.horse.update({
      where: { id: horseId },
      data: { status: "SUBMITTED" },
    });

    await tx.submission.create({
      data: {
        horseId,
        submittedById: userId,
        status: "SUBMITTED",
      },
    });

    return updated;
  });
};

export const reviewHorseSubmission = async (
  horseId: number,
  reviewerId: number,
  status: string,
  reviewNotes?: string,
) => {
  const validStatuses = ["UNDER_REVIEW", "APPROVED", "REJECTED"];
  if (!validStatuses.includes(status)) {
    throw new Error("Review status must be UNDER_REVIEW, APPROVED, or REJECTED.");
  }

  const horse = await prisma.horse.findUnique({ where: { id: horseId } });
  if (!horse) {
    throw new Error("Horse not found.");
  }
  if (horse.status !== "SUBMITTED" && horse.status !== "UNDER_REVIEW") {
    throw new Error("Only submitted horses can be reviewed.");
  }

  return prisma.$transaction(async (tx) => {
    const activeSubmission = await tx.submission.findFirst({
      where: {
        horseId,
        status: {
          in: ["SUBMITTED", "UNDER_REVIEW"],
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    if (!activeSubmission) {
      throw new Error("No active submission found for this horse.");
    }

    const updateData: any = {
      status,
    };

    if (status === "APPROVED") {
      updateData.registrationNumber = await generateRegistrationNumber(tx);
    }

    const updated = await tx.horse.update({
      where: { id: horseId },
      data: updateData,
    });

    await tx.submission.create({
      data: {
        horseId,
        submittedById: activeSubmission.submittedById,
        status,
        reviewNotes,
        reviewedById: reviewerId,
        submittedAt: activeSubmission.submittedAt,
        reviewedAt: new Date(),
      },
    });

    return updated;
  });
};
