import { Request, Response } from "express";
import { authenticateUser, createUser } from "../services/authService";

export const register = async (req: Request, res: Response) => {
  try {
    const user = await createUser(req.body);
    return res.status(201).json({ data: user });
  } catch (error: any) {
    return res.status(400).json({ error: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const authResult = await authenticateUser(req.body);
    return res.status(200).json({ data: authResult });
  } catch (error: any) {
    return res.status(401).json({ error: error.message });
  }
};
