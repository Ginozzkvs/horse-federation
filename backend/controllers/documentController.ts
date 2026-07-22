import { Request, Response } from "express";
import { prisma } from "../prisma/client";

export const getDocuments = async (req: Request, res: Response) => {
  const horseId = Number(req.params.id);
  const docs = await prisma.document.findMany({ where: { horseId } });
  return res.status(200).json({ data: docs });
};

export const uploadDocument = async (req: Request, res: Response) => {
  const horseId = Number(req.params.id);
  if (!req.file) return res.status(400).json({ error: "File upload required." });

  const type = (req.body.type as string) || "OTHER";
  const uploadedBy = (req as any).user?.userId || null;

  try {
    const doc = await prisma.document.create({
      data: {
        horseId,
        type,
        filePath: `/uploads/${req.file.filename}`,
        fileName: req.file.originalname,
        uploadedBy,
      },
    });

    return res.status(201).json({ data: doc });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
