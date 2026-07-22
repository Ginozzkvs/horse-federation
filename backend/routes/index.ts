import { Router } from "express";
import authRoutes from "./authRoutes";
import clubRoutes from "./clubRoutes";
import horseRoutes from "./horseRoutes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/clubs", clubRoutes);
router.use("/horses", horseRoutes);

export default router;
