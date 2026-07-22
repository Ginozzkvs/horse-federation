import { Router } from "express";
import { requireAuth } from "../middleware/authMiddleware";
import { requireRole } from "../middleware/roleMiddleware";
import {
  createHorse,
  getHorseById,
  getHorses,
  getStats,
  reviewHorse,
  submitHorse,
  updateHorse,
} from "../controllers/horseController";
import { createHealthRecord, getHealthRecords } from "../controllers/healthRecordController";
import multer from "multer";
import { getDocuments, uploadDocument } from "../controllers/documentController";

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

const router = Router();

router.get("/", requireAuth, getHorses);
router.get("/stats", requireAuth, getStats);
router.get("/:id/health-records", requireAuth, getHealthRecords);
router.post("/:id/health-records", requireAuth, upload.single("attachment"), createHealthRecord);
router.get("/:id/documents", requireAuth, getDocuments);
router.post("/:id/documents", requireAuth, upload.single("file"), uploadDocument);
router.get("/:id", requireAuth, getHorseById);
router.post("/", requireAuth, createHorse);
router.patch("/:id", requireAuth, updateHorse);
router.patch("/:id/submit", requireAuth, submitHorse);
router.patch("/:id/review", requireAuth, requireRole("FEDERATION_ADMIN"), reviewHorse);

export default router;
