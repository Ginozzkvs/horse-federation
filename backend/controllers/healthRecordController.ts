import { Request, Response } from "express";
import { createHorseHealthRecord, fetchHorseHealthRecords } from "../services/healthRecordService";

export const getHealthRecords = async (req: Request, res: Response) => {
  try {
    const user = req as any;
    const horseId = Number(req.params.id);
    const records = await fetchHorseHealthRecords(horseId, user.user?.role, user.user?.userId);
    return res.status(200).json({ data: records });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};

export const createHealthRecord = async (req: Request, res: Response) => {
  try {
    const user = req as any;
    const horseId = Number(req.params.id);
    const payload = {
      ...req.body,
      attachment: req.file ? `/uploads/${req.file.filename}` : undefined,
    };
    const record = await createHorseHealthRecord(horseId, user.user?.role, user.user?.userId, payload);
    return res.status(201).json({ data: record });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};
