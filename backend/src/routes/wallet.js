import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getWallet, withdraw } from "../controllers/walletController.js";

const router = Router();
router.use(protect);
router.get("/", getWallet);
router.post("/withdraw", withdraw);

export default router;