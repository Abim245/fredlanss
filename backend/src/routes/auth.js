import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { register, login, refresh, logout } from "../controllers/auth.js";

const router = Router();
router.post("/register", register);
router.post("/login", login);
router.post("/refresh", refresh);
router.post("/logout", logout);

export default router;