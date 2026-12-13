import { Router } from "express";
import { paystackWebhook } from "../controllers/escrow.js";

const router = Router();
// No `protect` here: Paystack is not a logged-in user. The signature check is the security.
router.post("/webhook", paystackWebhook);

export default router;