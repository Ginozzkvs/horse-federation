import { Request, Response } from "express";
import { createClubRecord, fetchClubById, fetchClubs } from "../services/clubService";

export const getClubs = async (_req: Request, res: Response) => {
  const clubs = await fetchClubs();
  return res.status(200).json({ data: clubs });
};

export const getClubById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const club = await fetchClubById(id);
  if (!club) {
    return res.status(404).json({ error: "Club not found." });
  }
  return res.status(200).json({ data: club });
};

export const createClub = async (req: Request, res: Response) => {
  try {
    const club = await createClubRecord(req.body);
    return res.status(201).json({ data: club });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
