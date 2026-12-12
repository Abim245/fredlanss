import Escrow from "../models/Escrow.js";
import Transaction from "../models/Transaction.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getJobOrThrow, sameId } from "../utils/jobAccess.js";
import { isValidSignature } from "../services/paymentService.js";
import { initFunding, handleChargeSuccess } from "../services/escrowService.js";

// POST /api/escrow/:jobId/fund   (client) -> returns the Paystack checkout link
export const fundEscrow = asyncHandler(async (req, res) => {
  const data = await initFunding({ jobId: req.params.jobId, clientId: req.user._id });
  res.json({ success: true, ...data });
});

// GET /api/escrow/verify/:reference   (client)
// After paying, the frontend calls this. It is the same idempotent function the webhook uses,
// which means funding also works on your laptop without a public webhook URL.
export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await handleChargeSuccess(req.params.reference);
  res.json({ success: true, result });
});

// GET /api/escrow/:jobId
export const getEscrow = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.jobId);
  const u = req.user;
  if (u.role !== "admin" && !sameId(job.client, u) && !sameId(job.selectedFreelancer, u)) {
    throw new AppError("You cannot view this escrow", 403);
  }
  const escrow = await Escrow.findOne({ job: job._id });
  if (!escrow) throw new AppError("No escrow for this job yet", 404);
  const transactions = await Transaction.find({ escrow: escrow._id }).sort({ createdAt: 1 });
  res.json({ success: true, escrow, transactions });
});

// POST /api/payments/webhook   (Paystack calls this; NO login, so the signature is the login)
export const paystackWebhook = asyncHandler(async (req, res) => {
  if (!isValidSignature(req.rawBody, req.headers["x-paystack-signature"])) {
    return res.sendStatus(401);
  }
  const event = req.body;
  if (event.event === "charge.success") {
    // If this throws, Paystack gets a 500 and retries later. That is safe: it is idempotent.
    await handleChargeSuccess(event.data.reference);
  }
  res.sendStatus(200);
});