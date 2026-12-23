import Dispute from "../models/Dispute.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireFields, assertObjectId } from "../utils/validate.js";
import { getJobOrThrow, isParticipant, sameId } from "../utils/jobAccess.js";
import { openDispute, resolveDispute } from "../services/escrowService.js";
import { notify, notifyMany } from "../services/notificationService.js";
import { uploadBuffer } from "../utils/Cloudinary.js";
// POST /api/jobs/:id/dispute   (client or selected freelancer) { reason, evidence? }
export const raiseDispute = asyncHandler(async (req, res) => {
  requireFields(req.body, ["reason"]);
  const job = await getJobOrThrow(req.params.id);
  if (!isParticipant(job, req.user)) throw new AppError("You are not part of this job", 403);
    // Evidence files arrive as multipart field "evidence" (multer), then go to Cloudinary.
  const evidence = await Promise.all(
    (req.files || []).map(
      async (f) => (await uploadBuffer(f.buffer, `fredlanss/disputes/${job._id}`)).secure_url
    )
  );

  const dispute = await openDispute({
    job,
    userId: req.user._id,
    reason: req.body.reason,
    evidence,
  });
  const other = sameId(job.client, req.user) ? job.selectedFreelancer : job.client;
  const admins = await User.find({ role: "admin" }).select("_id");
  await notify(other, { type: "dispute_opened", message: `A dispute was opened on "${job.title}". Payments are frozen.`, job: job._id, email: true });
  await notifyMany(admins.map((a) => a._id), { type: "dispute_opened", message: `New dispute on "${job.title}".`, job: job._id });

  res.status(201).json({ success: true, dispute });
});

// GET /api/disputes?status=open   (admin)
export const listDisputes = asyncHandler(async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const disputes = await Dispute.find(filter)
    .populate("job", "title price status")
    .populate("raisedBy", "name role")
    .sort({ createdAt: -1 });
  res.json({ success: true, disputes });
});

// PATCH /api/disputes/:id/resolve   (admin) { resolution, clientPercent?, adminNote? }
export const resolve = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, "dispute id");
  const { resolution, adminNote } = req.body;
  if (!["full_refund", "split", "full_release"].includes(resolution)) {
    throw new AppError("resolution must be full_refund, split or full_release", 400);
  }
  let clientPercent;
  if (resolution === "split") {
    clientPercent = Number(req.body.clientPercent);
    if (!Number.isFinite(clientPercent) || clientPercent < 1 || clientPercent > 99) {
      throw new AppError("clientPercent must be between 1 and 99 for a split", 400);
    }
  }
  const result = await resolveDispute(req.params.id, req.user._id, { resolution, clientPercent, adminNote });
  res.json({ success: true, dispute: result.dispute, job: result.job });
});

// GET /api/jobs/:id/dispute   (client, selected freelancer or admin)
// The latest dispute on this job (open or resolved), or null.
export const getJobDispute = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (req.user.role !== "admin" && !isParticipant(job, req.user)) {
    throw new AppError("Not allowed", 403);
  }
  const dispute = await Dispute.findOne({ job: job._id })
    .sort({ createdAt: -1 })
    .populate("raisedBy", "name role");
  res.json({ success: true, dispute });
});