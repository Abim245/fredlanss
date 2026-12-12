import Notification from "../models/Notification.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { assertObjectId } from "../utils/validate.js";

// GET /api/notifications
export const listNotifications = asyncHandler(async (req, res) => {
  const [notifications, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ success: true, unread, notifications });
});

// PATCH /api/notifications/:id/read
export const markRead = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id);
  const n = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id }, // can only touch your own
    { isRead: true },
    { new: true }
  );
  if (!n) throw new AppError("Notification not found", 404);
  res.json({ success: true, notification: n });
});

// PATCH /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ success: true });
});