import Bid from "../models/Application.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireFields, assertObjectId } from "../utils/validate.js";
import { getJobOrThrow, sameId } from "../utils/jobAccess.js";
import { notify } from "../services/notificationService.js";

// POST /api/jobs/:id/bids   (freelancer)
export const placeBid = asyncHandler(async (req, res) => {
  requireFields(req.body, ["proposal"]);
  assertObjectId(req.params.id, "job id");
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

// GET /api/jobs/:id/my-bid   (freelancer): my own bid on this job, incl. AI result + reason
// "bid" is null if I haven't bid.
export const getMyBid = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, "job id");
  const bid = await Bid.findOne({ job: req.params.id, freelancer: req.user._id });
  res.json({ success: true, bid });
});

// GET /api/bids/mine   (freelancer): all my bids with a little job info
export const listMyBids = asyncHandler(async (req, res) => {
  const bids = await Bid.find({ freelancer: req.user._id })
    .sort({ createdAt: -1 })
    .populate("job", "title price status");
  res.json({ success: true, bids });
});