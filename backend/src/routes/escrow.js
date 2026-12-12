import { Router } from "express";
import { protect, authorize } from "../middleware/auth.js";
import { fundEscrow, verifyPayment, getEscrow } from "../controllers/escrowController.js";

const router = Router();
router.use(protect);

router.get("/verify/:reference", authorize("client"), verifyPayment);
router.post("/:jobId/fund", authorize("client"), fundEscrow);
router.get("/:jobId", getEscrow);

export default router;