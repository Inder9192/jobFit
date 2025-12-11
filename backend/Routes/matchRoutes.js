import express from "express";
import {matchResumeToJD} from "../Controllers/matchController.js";
import {protect} from "../Middlewares/authMiddleware.js"

const router=express.Router();

router.post("/",protect, matchResumeToJD);

export default router;
