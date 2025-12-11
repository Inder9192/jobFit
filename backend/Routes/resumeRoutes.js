import express from "express";
import { uploadResume } from "../Controllers/resumeController.js";
import { upload } from "../Middlewares/uploadMiddleware.js";
import { protect } from "../Middlewares/authMiddleware.js";
import { analyzeResume } from "../Controllers/analysisController.js";
const router = express.Router();

router.post("/upload", protect, upload.single("resume"), uploadResume);
router.post("/analyze",protect,analyzeResume);
export default router;
