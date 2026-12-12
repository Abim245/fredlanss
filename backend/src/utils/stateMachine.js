import AppError from "./AppError.js";

// THE state machine. Every job status change must be listed here.
// key = current status, value = statuses it is allowed to move to.
export const JOB_TRANSITIONS = {
  open: ["matching", "cancelled"],
  matching: ["awaiting_funding", "open"], // back to "open" if nobody bid yet
  awaiting_funding: ["in_progress", "cancelled"],
  in_progress: ["submitted", "disputed"],
  submitted: ["completed", "revision_requested", "disputed"],
  revision_requested: ["submitted", "disputed"],
  disputed: ["completed", "cancelled"], // an admin decides which
  completed: [],
  cancelled: [],
};

export const canTransition = (from, to) =>
  JOB_TRANSITIONS[from]?.includes(to) ?? false;

export function assertTransition(from, to) {
  if (!canTransition(from, to)) {
    throw new AppError(`Illegal job status change: ${from} -> ${to}`, 409);
  }
}

// Use this instead of `job.status = "..."`. It only sets the status in memory:
// you still call job.save() (with the session if you are inside a transaction).
export function setJobStatus(job, to) {
  assertTransition(job.status, to);
  job.status = to;
  return job;
}