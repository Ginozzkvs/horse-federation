import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import { createClub, getClubById, getClubs } from "../controllers/clubController";

const router = Router();

router.get("/", getClubs);
router.get("/:id", requireAuth, getClubById);
router.post("/", requireAuth, requireRole("FEDERATION_ADMIN"), createClub);

export default router;
