import { Request, Response } from "express";
import {
  createHorseRecord,
  fetchHorseById,
  fetchHorses,
  fetchStats,
  reviewHorseSubmission,
  submitHorseForReview,
  updateHorseRecord,
} from "../services/horseService";

export const getStats = async (req: Request, res: Response) => {
  const user = req as any;
  try {
    const stats = await fetchStats(user.user.role, user.user.userId);
    return res.status(200).json({ data: stats });
  } catch (error: any) {
    return res.status(500).json({ error: error.message });
  }
};

export const getHorses = async (req: Request, res: Response) => {
  const user = req as any;
  const query = typeof req.query.q === "string" ? req.query.q : "";
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  
  const { horses, total } = await fetchHorses(user.user?.role, user.user?.userId, query, limit, offset);
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;
  
  return res.status(200).json({ 
    data: horses,
    pagination: {
      total,
      limit,
      offset,
      currentPage,
      totalPages,
    }
  });
};

export const getHorseById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const horse = await fetchHorseById(id);
  if (!horse) {
    return res.status(404).json({ error: "Horse not found." });
  }
  return res.status(200).json({ data: horse });
};

export const createHorse = async (req: Request, res: Response) => {
  try {
    const user = req as any;
    const horse = await createHorseRecord({
      ...req.body,
      createdBy: user.user.userId,
    });
    return res.status(201).json({ data: horse });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};

export const updateHorse = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const user = req as any;

  try {
    const horse = await updateHorseRecord(id, user.user.role, user.user.userId, req.body);
    return res.status(200).json({ data: horse });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};

export const submitHorse = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  try {
    const user = req as any;
    const horse = await submitHorseForReview(id, user.user.userId);
    return res.status(200).json({ data: horse });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};

export const reviewHorse = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const { status, reviewNotes } = req.body;
  const user = req as any;

  try {
    const horse = await reviewHorseSubmission(id, user.user.userId, status, reviewNotes);
    return res.status(200).json({ data: horse });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
