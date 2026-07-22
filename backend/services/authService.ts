import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma/client";

const jwtSecret = process.env.JWT_SECRET || "change-me";

export const createUser = async (payload: any) => {
  const { email, password, firstName, lastName, role, clubId } = payload;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new Error("User with this email already exists.");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role,
      clubId,
    },
  });

  return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, role: user.role };
};

export const authenticateUser = async (payload: any) => {
  const { email, password } = payload;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new Error("Invalid credentials.");
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new Error("Invalid credentials.");
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, jwtSecret, { expiresIn: "8h" });
  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    },
  };
};
