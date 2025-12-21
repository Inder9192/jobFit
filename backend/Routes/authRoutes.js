import express from "express";
import { signup, login, getMe } from "../Controllers/authController.js";
import { protect } from "../Middlewares/authMiddleware.js";
import { validate } from "../Middlewares/validationMiddleware.js";
import { signupSchema } from "../Validation/authValidation.js";
import { loginSchema } from "../Validation/authValidation.js";
const router = express.Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.get("/me", protect, getMe);

export default router;
