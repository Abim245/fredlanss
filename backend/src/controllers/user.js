import User from "../models/User.js";
import Review from "../models/Review.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertObjectId } from "../utils/validate.js";

// GET /api/users/:id   (any logged-in user): PUBLIC fields only. Never email or wallet.
export const getUser = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const user = await User.findById(req.params.id).select(
    "name role skills bio rating completedJobs createdAt"
  );
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, user });
});

// GET /api/users/:id/reviews   reviews this person has RECEIVED
export const listUserReviews = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, "user id");
  const reviews = await Review.find({ reviewee: req.params.id })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate("reviewer", "name")
    .populate("job", "title");
  res.json({ success: true, reviews });
});