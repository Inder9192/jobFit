import express from "express";
import { protect } from "../Middlewares/authMiddleware.js";
import {
  saveHistory,
  getUserHistory,
  getHistoryById,
  deleteHistoryById,
  clearAllHistory
} from "../Controllers/historyController.js";

const router = express.Router();

router.post("/save", protect, saveHistory);

router.get("/", protect, getUserHistory);

router.get("/:id", protect, getHistoryById);

router.delete("/:id", protect, deleteHistoryById);

router.delete("/", protect, clearAllHistory);

export default router;
