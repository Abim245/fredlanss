import Bid from "../models/Application.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireFields } from "../utils/validate.js";
import { getJobOrThrow, sameId } from "../utils/jobAccess.js";
import { notify } from "../services/notificationService.js";

// POST /api/jobs/:id/bids   (freelancer)
export const placeBid = asyncHandler(async (req, res) => {
  requireFields(req.body, ["proposal"]);
  const job = await getJobOrThrow(req.params.id);

  if (job.status !== "open") throw new AppError("This job is not accepting bids", 409);
  if (job.bidDeadline && new Date() > job.bidDeadline) throw new AppError("Bidding has closed", 409);

  // The job price must sit inside the freelancer's own range.
  const { min, max } = req.user.bidRange || {};
  if (min == null || max == null || job.price < min || job.price > max) {
    throw new AppError("This job's price is outside your bid range", 403);
  }

  let bid;
  try {
    bid = await Bid.create({
      job: job._id,
      freelancer: req.user._id,
      proposal: req.body.proposal,
      proposedPrice: req.body.proposedPrice,
    });
  } catch (err) {
    if (err.code === 11000) throw new AppError("You already bid on this job", 409); // unique index
    throw err;
  }

  await notify(job.client, {
    type: "new_bid",
    message: `${req.user.name} placed a bid on "${job.title}".`,
    job: job._id,
  });
  res.status(201).json({ success: true, bid });
});

// GET /api/jobs/:id/bids   (job owner or admin)
export const listBids = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (req.user.role !== "admin" && !sameId(job.client, req.user)) {
    throw new AppError("This is not your job", 403);
  }
  const bids = await Bid.find({ job: job._id })
    .populate("freelancer", "name skills rating completedJobs")
    .sort({ createdAt: -1 });
  res.json({ success: true, bids });
});