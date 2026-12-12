import { Router } from "express";
import jobRoutes from "./jobRoutes.js";
import escrowRoutes from "./escrowRoutes.js";
import paymentRoutes from "./paymentRoutes.js";
import walletRoutes from "./walletRoutes.js";
import disputeRoutes from "./disputeRoutes.js";
import notificationRoutes from "./notificationRoutes.js";

// In app.js:  app.use("/api", routes)
// (keep your own /api/auth and /api/users routes mounted separately)
const router = Router();
router.use("/jobs", jobRoutes);
router.use("/escrow", escrowRoutes);
router.use("/payments", paymentRoutes);
router.use("/wallet", walletRoutes);
router.use("/disputes", disputeRoutes);
router.use("/notifications", notificationRoutes);

export default router;