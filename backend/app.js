import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./Routes/authRoutes.js";
import jobRoutes from "./Routes/jobRoutes.js";
import resumeRoutes from "./Routes/resumeRoutes.js";
import matchRoutes from "./Routes/matchRoutes.js";
import historyRoutes from "./Routes/historyRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/resume", resumeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/match",matchRoutes)
app.use("/api/job", jobRoutes);
app.use("/api/history", historyRoutes);
export default app;
