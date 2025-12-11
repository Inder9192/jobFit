import express from "express";
import { analyzeJobDescription } from "../Controllers/jobController.js";
import { protect } from "../Middlewares/authMiddleware.js"; 
const router = express.Router();

router.post("/analyze",protect, analyzeJobDescription);

export default router;
