import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { register, login, refreshToken, logout, getMe , updateProfile } from "../controllers/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateProfile);
router.post("/logout", logout);

export default router;