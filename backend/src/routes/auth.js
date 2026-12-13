import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { register, login, refreshToken, logout } from "../controllers/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);

export default router;