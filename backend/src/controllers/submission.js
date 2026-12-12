import Submission from "../models/Submission.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { requireFields } from "../utils/validate.js";
import { getJobOrThrow, sameId, isParticipant } from "../utils/jobAccess.js";
import { setJobStatus } from "../utils/stateMachine.js";
import { uploadBuffer } from "../utils/cloudinary.js";
import { notify } from "../services/notificationService.js";
import { completeJob } from "../services/escrowService.js";

const MAX_REVISIONS = () => Number(process.env.MAX_REVISIONS) || 3;

// POST /api/jobs/:id/submit   (selected freelancer)  multipart: files[] + note
export const submitWork = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (!sameId(job.selectedFreelancer, req.user)) throw new AppError("You are not the freelancer on this job", 403);
  if (!["in_progress", "revision_requested"].includes(job.status)) {
    throw new AppError("This job is not accepting submissions right now", 409);
  }
  if (!req.files?.length && !req.body.note) throw new AppError("Attach a file or write a note", 400);

  const files = await Promise.all(
    (req.files || []).map(async (f) => {
      const r = await uploadBuffer(f.buffer, `fredlanss/submissions/${job._id}`);
      return { url: r.secure_url, publicId: r.public_id, name: f.originalname };
    })
  );

  const submission = await Submission.create({
    job: job._id, freelancer: req.user._id, files, note: req.body.note, status: "submitted",
  });
  setJobStatus(job, "submitted");
  await job.save();

  await notify(job.client, {
    type: "submitted",
    message: `Work was submitted for "${job.title}". Please review it.`,
    job: job._id,
    email: true,
  });
  res.status(201).json({ success: true, submission });
});

// GET /api/jobs/:id/submission   (latest one; client, freelancer or admin)
export const getSubmission = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (req.user.role !== "admin" && !isParticipant(job, req.user)) throw new AppError("Not allowed", 403);
  const submission = await Submission.findOne({ job: job._id }).sort({ submittedAt: -1 });
  res.json({ success: true, submission });
});

// POST /api/jobs/:id/approve   (client) -> releases the remaining 80%
export const approveWork = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (!sameId(job.client, req.user)) throw new AppError("This is not your job", 403);
  const result = await completeJob(job._id);
  res.json({ success: true, job: result.job, paidToFreelancer: result.payout });
});

// POST /api/jobs/:id/request-revision   (client) { feedback }
export const requestRevision = asyncHandler(async (req, res) => {
  requireFields(req.body, ["feedback"]);
  const job = await getJobOrThrow(req.params.id);
  if (!sameId(job.client, req.user)) throw new AppError("This is not your job", 403);
  if (job.revisionCount >= MAX_REVISIONS()) {
    throw new AppError("Revision limit reached. Approve the work or open a dispute.", 409);
  }

  setJobStatus(job, "revision_requested"); // only valid from "submitted"
  job.revisionCount += 1;
  await job.save();
  await Submission.findOneAndUpdate(
    { job: job._id, status: "submitted" },
    { status: "revision_requested", clientFeedback: req.body.feedback }
  );
  await notify(job.selectedFreelancer, {
    type: "revision_requested",
    message: `The client requested changes on "${job.title}": ${req.body.feedback}`,
    job: job._id,
    email: true,
  });
  res.json({ success: true, job });
});