import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { listDisputes, resolve } from "../controllers/disputeController.js";

const router = Router();
router.use(protect, authorize("admin"));
router.get("/", listDisputes);
router.patch("/:id/resolve", resolve);

export default router;