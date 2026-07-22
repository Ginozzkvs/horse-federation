import { prisma } from "../prisma/client";
import bcrypt from "bcryptjs";

export interface AdminBootstrapConfig {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  clubName: string;
  clubCode: string;
}

export function getAdminBootstrapConfig(): AdminBootstrapConfig | null {
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim();
  const password = process.env.INITIAL_ADMIN_PASSWORD?.trim();

  if (!email || !password) {
    return null;
  }

  if (password.length < 12) {
    throw new Error("INITIAL_ADMIN_PASSWORD must be at least 12 characters long.");
  }

  return {
    email,
    password,
    firstName: process.env.INITIAL_ADMIN_FIRST_NAME?.trim() || "Federation",
    lastName: process.env.INITIAL_ADMIN_LAST_NAME?.trim() || "Admin",
    clubName: process.env.INITIAL_ADMIN_CLUB_NAME?.trim() || "Federation Club",
    clubCode: process.env.INITIAL_ADMIN_CLUB_CODE?.trim() || "FED-CLUB-001",
  };
}

export async function ensureAdmin() {
  const config = getAdminBootstrapConfig();

  if (!config) {
    console.log("Skipping admin bootstrap. Set INITIAL_ADMIN_EMAIL and INITIAL_ADMIN_PASSWORD to create the initial federation admin account.");
    return;
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email: config.email } });

    if (!existing) {
      const hashed = await bcrypt.hash(config.password, 10);
      const newAdmin = await prisma.user.create({
        data: {
          email: config.email,
          password: hashed,
          firstName: config.firstName,
          lastName: config.lastName,
          role: "FEDERATION_ADMIN",
        },
      });
      console.log("Created admin user with id:", newAdmin.id, "email:", newAdmin.email);
    } else {
      console.log("Admin user already exists:", existing.email);
      if (existing.role !== "FEDERATION_ADMIN") {
        await prisma.user.update({
          where: { id: existing.id },
          data: { role: "FEDERATION_ADMIN" },
        });
        console.log("Updated existing user to FEDERATION_ADMIN role.");
      }
    }

    const existingClub = await prisma.club.findUnique({ where: { code: config.clubCode } });
    if (!existingClub) {
      const clubNameTaken = await prisma.club.findFirst({ where: { name: config.clubName } });
      if (!clubNameTaken) {
        const club = await prisma.club.create({
          data: {
            name: config.clubName,
            code: config.clubCode,
            address: "Federation Headquarters",
            contactName: `${config.firstName} ${config.lastName}`,
            contactEmail: config.email,
          },
        });
        console.log("Created default club with id:", club.id, "name:", club.name);
      } else {
        console.log("Default club already exists under different code:", clubNameTaken.code);
      }
    } else {
      console.log("Default club already exists:", existingClub.name);
    }
  } catch (error) {
    console.error("Error ensuring admin user or club:", error);
  }
}
