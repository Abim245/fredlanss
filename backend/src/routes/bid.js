import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listMyBids } from "../controllers/bid.js";

const router = Router();
router.get("/mine", protect, authorize("freelancer"), listMyBids);

export default router;