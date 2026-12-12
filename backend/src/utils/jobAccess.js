import Job from "../models/Job.js";
import AppError from "./AppError.js";
import { assertObjectId } from "./validate.js";

// Compares two ids whether they are ObjectIds, strings or populated docs.
export const sameId = (a, b) =>
  a != null && b != null && String(a._id ?? a) === String(b._id ?? b);

export const isParticipant = (job, user) =>
  sameId(job.client, user) || sameId(job.selectedFreelancer, user);

export async function getJobOrThrow(id) {
  assertObjectId(id, "job id");
  const job = await Job.findById(id);
  if (!job) throw new AppError("Job not found", 404);
  return job;
}