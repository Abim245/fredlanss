import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { getUser, listUserReviews } from "../controllers/user.js";

const router = Router();
router.use(protect);
router.get("/:id", getUser);
router.get("/:id/reviews", listUserReviews);

export default router;