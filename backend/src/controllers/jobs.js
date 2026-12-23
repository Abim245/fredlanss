import Job from "../models/Job.js";
import Bid from "../models/Application.js";
import Escrow from "../models/Escrow.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireFields, assertMoney } from "../utils/validate.js";
import { getJobOrThrow, sameId } from "../utils/jobAccess.js";
import { setJobStatus } from "../utils/stateMachine.js";
import { notify, notifyMany } from "../services/notificationService.js";
import { selectFreelancerForJob } from "../services/selectionService.js";

const windowMs = () => (Number(process.env.BID_WINDOW_HOURS) || 24) * 3600 * 1000;

// Skills are compared as lowercase text, so "React" and "react" match.
const normaliseSkills = (arr) =>
  [...new Set((Array.isArray(arr) ? arr : []).map((s) => String(s).trim().toLowerCase()).filter(Boolean))];

// POST /api/jobs   (client)
export const createJob = asyncHandler(async (req, res) => {
  requireFields(req.body, ["title", "description", "price"]);
  const price = assertMoney(req.body.price, "price");
  const skillsRequired = normaliseSkills(req.body.skillsRequired);

  const job = await Job.create({
    client: req.user._id, // identity comes from the token, never from the body
    title: req.body.title,
    description: req.body.description,
    category: req.body.category,
    skillsRequired,
    price,
    deadline: req.body.deadline,
    bidDeadline: new Date(Date.now() + windowMs()),
    status: "open",
  });

  // MATCHING: freelancers whose bid range contains the price (and who share a skill).
  const filter = {
    role: "freelancer",
    "bidRange.min": { $lte: price },
    "bidRange.max": { $gte: price },
  };
  if (skillsRequired.length) filter.skills = { $in: skillsRequired };
  const matches = await User.find(filter).select("_id");

  await notifyMany(
    matches.map((m) => m._id),
    { type: "new_job", message: `New job in your price range: "${job.title}"`, job: job._id, email: true }
  );

  res.status(201).json({ success: true, job, notified: matches.length });
});

// GET /api/jobs?category=&status=&page=&limit=
export const listJobs = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  const { role } = req.user;

  const filter = {};
  if (role === "client") filter.client = req.user._id; // clients see only their jobs
  if (role === "freelancer") filter.$or = [{ status: "open" }, { selectedFreelancer: req.user._id }];
  if (req.query.category) filter.category = req.query.category;
  if (req.query.status && role !== "freelancer") filter.status = req.query.status;

  const [jobs, total] = await Promise.all([
  Job.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .populate("client", "name"),
  Job.countDocuments(filter),
]);
  res.json({ success: true, page, limit, total, jobs });
});

// GET /api/jobs/:id// GET /api/jobs/:id
export const getJob = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  const u = req.user;
  const isOwner = sameId(job.client, u);
  const isSelected = sameId(job.selectedFreelancer, u);
  // A freelancer who bid must still be able to open the job after losing (to read the feedback).
  const isBidder =
    u.role === "freelancer" && !isOwner && !isSelected &&
    !!(await Bid.exists({ job: job._id, freelancer: u._id }));

  const allowed =
    u.role === "admin" || isOwner || isSelected || isBidder ||
    (u.role === "freelancer" && job.status === "open");
  if (!allowed) throw new AppError("You cannot view this job", 403);

  await job.populate([
    { path: "client", select: "name" },
    ...(u.role === "freelancer" && !isSelected
      ? []
      : [{ path: "selectedFreelancer", select: "name rating completedJobs" }]),
  ]);

  const data = job.toObject();
  // Freelancers who were not chosen don't get to see who was.
  if (u.role === "freelancer" && !isSelected) {
    delete data.selectedFreelancer;
    delete data.selectedBid;
  }
  res.json({ success: true, job: data });
});
// PATCH /api/jobs/:id   (owner, only while "open")
// Price can't change after posting: freelancers were matched and notified using it.
export const updateJob = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (!sameId(job.client, req.user)) throw new AppError("This is not your job", 403);
  if (job.status !== "open") throw new AppError("Only open jobs can be edited", 409);

  for (const field of ["title", "description", "category", "deadline"]) {
    if (req.body[field] !== undefined) job[field] = req.body[field];
  }
  if (req.body.skillsRequired !== undefined) job.skillsRequired = normaliseSkills(req.body.skillsRequired);
  await job.save();
  res.json({ success: true, job });
});

// POST /api/jobs/:id/cancel   (owner; only while NO money is in escrow)
export const cancelJob = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (!sameId(job.client, req.user)) throw new AppError("This is not your job", 403);
  if (!["open", "awaiting_funding"].includes(job.status)) {
    throw new AppError("Only jobs with no money in escrow can be cancelled. Open a dispute instead.", 409);
  }
  const escrow = await Escrow.findOne({ job: job._id });
  if (escrow && escrow.status !== "pending_funding") {
    throw new AppError("Escrow is already funded", 409);
  }

  const selected = job.selectedFreelancer;
  setJobStatus(job, "cancelled");
  await job.save();
  await Bid.updateMany({ job: job._id, status: { $in: ["pending", "selected"] } }, { status: "rejected" });
  if (selected) {
    await notify(selected, { type: "cancelled", message: `"${job.title}" was cancelled by the client.`, job: job._id });
  }
  res.json({ success: true, job });
});
// POST /api/jobs/:id/select   (owner or admin)
// = "Close bidding": new bids are refused from this moment (status leaves "open"),
// then the AI picks one freelancer. Takes a few seconds, so the frontend shows a spinner.
export const selectNow = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (req.user.role !== "admin" && !sameId(job.client, req.user)) {
    throw new AppError("This is not your job", 403);
  }
  if (job.status !== "open") throw new AppError("Bidding is already closed for this job", 409);
  const pending = await Bid.countDocuments({ job: job._id, status: "pending" });
  if (pending === 0) throw new AppError("There are no bids to choose from yet", 409);

  const result = await selectFreelancerForJob(job._id);
  if (result.skipped) throw new AppError("This job is not open for selection", 409);

  const updated = await Job.findById(job._id);
  res.json({ success: true, result, job: updated });
});