import Review from "../models/Review.js";
import User from "../models/User.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getJobOrThrow, isParticipant, sameId } from "../utils/jobAccess.js";

// POST /api/jobs/:id/reviews { rating, comment }   (after the job is completed)
export const createReview = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (job.status !== "completed") throw new AppError("You can only review completed jobs", 409);
  if (!isParticipant(job, req.user)) throw new AppError("You are not part of this job", 403);

  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError("rating must be a whole number from 1 to 5", 400);
  }

  const reviewee = sameId(job.client, req.user) ? job.selectedFreelancer : job.client;
  let review;
  try {
    review = await Review.create({
      job: job._id, reviewer: req.user._id, reviewee, rating, comment: req.body.comment,
    });
  } catch (err) {
    if (err.code === 11000) throw new AppError("You already reviewed this job", 409);
    throw err;
  }

  // Recompute the reviewee's average from all their reviews.
  const [stats] = await Review.aggregate([
    { $match: { reviewee } },
    { $group: { _id: null, avg: { $avg: "$rating" } } },
  ]);
  await User.updateOne({ _id: reviewee }, { rating: Math.round(stats.avg * 10) / 10 });

  res.status(201).json({ success: true, review });
});

// GET /api/jobs/:id/reviews   (client, selected freelancer or admin)
// Lets the job page know whether I have already reviewed this job.
export const listJobReviews = asyncHandler(async (req, res) => {
  const job = await getJobOrThrow(req.params.id);
  if (req.user.role !== "admin" && !isParticipant(job, req.user)) {
    throw new AppError("Not allowed", 403);
  }
  const reviews = await Review.find({ job: job._id }).populate("reviewer", "name");
  res.json({ success: true, reviews });
});