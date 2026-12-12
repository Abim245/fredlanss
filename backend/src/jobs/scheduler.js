import cron from "node-cron";
import Job from "../models/Job.js";
import Submission from "../models/Submission.js";
import { selectFreelancerForJob } from "../services/selectionService.js";
import { completeJob } from "../services/escrowService.js";

// Called once from server.js, after the database is connected.
// Every task is safe to run on two servers at once, because each one
// starts with an atomic "claim" (see selectionService and escrowService).
export function startScheduler() {
  // EVERY MINUTE: close bidding windows that have expired, and rescue stuck jobs.
  cron.schedule("* * * * *", async () => {
    try {
      const due = await Job.find({ status: "open", bidDeadline: { $lte: new Date() } }).select("_id");
      for (const job of due) {
        await selectFreelancerForJob(job._id).catch((e) => console.error("selection failed:", e.message));
      }
      // A job stuck in "matching" (server crashed mid-selection) goes back to "open".
      await Job.updateMany(
        { status: "matching", updatedAt: { $lt: new Date(Date.now() - 10 * 60 * 1000) } },
        { status: "open" }
      );
    } catch (err) {
      console.error("scheduler (selection) error:", err.message);
    }
  });

  // EVERY HOUR: auto-approve work the client has ignored for too long.
  cron.schedule("0 * * * *", async () => {
    try {
      const days = Number(process.env.AUTO_APPROVE_DAYS) || 5;
      const cutoff = new Date(Date.now() - days * 24 * 3600 * 1000);
      const stale = await Submission.find({ status: "submitted", submittedAt: { $lte: cutoff } });
      for (const s of stale) {
        await completeJob(s.job).catch((e) => console.error("auto-approve failed:", e.message));
      }
    } catch (err) {
      console.error("scheduler (auto-approve) error:", err.message);
    }
  });
}