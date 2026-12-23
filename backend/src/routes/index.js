import { Router } from "express";
import authRoutes from "./auth.js";
import escrowRoutes from "./escrow.js";
import paymentRoutes from "./leger.js";
import walletRoutes from "./wallet.js";
import jobRoutes from "./job.js";
import disputeRoutes from "./dispute.js";
import notificationRoutes from "./notification.js";
import bidRoutes from "./bid.js";
import userRoutes from "./user.js";
// In app.js:  app.use("/api", routes)
// (keep your own /api/auth and /api/users routes mounted separately)
const router = Router();
router.use("/auth", authRoutes);
router.use("/jobs", jobRoutes);
router.use("/escrow", escrowRoutes);
router.use("/payments", paymentRoutes);
router.use("/wallet", walletRoutes);
router.use("/disputes", disputeRoutes);
router.use("/notifications", notificationRoutes);
router.use("/bids", bidRoutes);
router.use("/users", userRoutes);

export default router;