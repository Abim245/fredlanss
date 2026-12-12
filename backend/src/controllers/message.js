import Message from "../models/Message.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getJobOrThrow, isParticipant, sameId } from "../utils/jobAccess.js";
import { emitToUser } from "../socket.js";

// Only the client and the SELECTED freelancer can chat about a job.
async function getChatJob(req) {
  const job = await getJobOrThrow(req.params.id);
  if (!job.selectedFreelancer) throw new AppError("Chat opens once a freelancer is selected", 409);
  if (!isParticipant(job, req.user)) throw new AppError("You are not part of this job", 403);
  return job;
}

// POST /api/jobs/:id/messages { text }
export const sendMessage = asyncHandler(async (req, res) => {
  const job = await getChatJob(req);
  const text = String(req.body.text || "").trim();
  if (!text) throw new AppError("Message cannot be empty", 400);
  if (text.length > 2000) throw new AppError("Message is too long", 400);

  const message = await Message.create({ job: job._id, sender: req.user._id, text });
  const other = sameId(job.client, req.user) ? job.selectedFreelancer : job.client;
  emitToUser(other, "message", message); // live delivery over Socket.IO
  res.status(201).json({ success: true, message });
});

// GET /api/jobs/:id/messages
export const listMessages = asyncHandler(async (req, res) => {
  const job = await getChatJob(req);
  const messages = await Message.find({ job: job._id }).sort({ createdAt: 1 }).limit(500);
  res.json({ success: true, messages });
});