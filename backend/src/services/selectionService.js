import Job from "../models/Job.js";
import Bid from "../models/Application.js";
import { setJobStatus } from "../utils/stateMachine.js";
import { rankCandidates, fallbackRank } from "./aiService.js";
import { notify } from "./notificationService.js";

const windowMs = () => (Number(process.env.BID_WINDOW_HOURS) || 24) * 3600 * 1000;

// Picks ONE freelancer for a job. Called by the scheduler (window closed)
// or by the client ("select now"). Safe to call twice at the same time.
export async function selectFreelancerForJob(jobId) {
  // 1. CLAIM THE JOB atomically: open -> matching. Only ONE caller can win this.
  //    A second caller (cron + client click) gets null and stops.
  const job = await Job.findOneAndUpdate(
    { _id: jobId, status: "open" },
    { status: "matching" },
    { new: true }
  );
  if (!job) return { skipped: true };

  const bids = await Bid.find({ job: job._id, status: "pending" }).populate(
    "freelancer",
    "name skills rating completedJobs"
  );

  // 2. Nobody bid: reopen and extend the window.
  if (bids.length === 0) {
    job.status = "open"; // matching -> open is allowed in the state machine
    job.bidDeadline = new Date(Date.now() + windowMs());
    await job.save();
    await notify(job.client, {
      type: "no_bids",
      message: `No bids yet on "${job.title}". The bidding window was extended.`,
      job: job._id,
    });
    return { noBids: true };
  }

  // 3. Ask the AI (fallback if it fails).
  const candidates = bids.map((b) => ({
    bidId: String(b._id),
    name: b.freelancer.name,
    skills: b.freelancer.skills,
    rating: b.freelancer.rating,
    completedJobs: b.freelancer.completedJobs,
    proposal: (b.proposal || "").slice(0, 1500),
  }));

  let ranking;
  let usedFallback = false;
  try {
    ranking = await rankCandidates(job, candidates);
  } catch (err) {
    console.error("AI ranking failed, using fallback:", err.message);
    ranking = fallbackRank(candidates);
    usedFallback = true;
  }
  ranking.sort((a, b) => b.score - a.score);

  // 4. Save the decision (score + reason are kept so it can be explained later).
  const winner = bids.find((b) => String(b._id) === ranking[0].bidId);
  await Promise.all(
    ranking.map((r) =>
      Bid.updateOne(
        { _id: r.bidId },
        {
          aiScore: r.score,
          aiReason: r.reason,
          status: r.bidId === ranking[0].bidId ? "selected" : "rejected",
        }
      )
    )
  );

  job.selectedFreelancer = winner.freelancer._id;
  job.selectedBid = winner._id;
  setJobStatus(job, "awaiting_funding"); // matching -> awaiting_funding
  await job.save();

  // 5. Tell everyone. Each freelancer gets the reason written about THEIR bid.
  const reasonOf = new Map(ranking.map((r) => [r.bidId, r.reason]));
  const losers = bids.filter((b) => String(b._id) !== String(winner._id));
  await Promise.all([
    notify(winner.freelancer._id, {
      type: "selected",
      message: `You were selected for "${job.title}". Waiting for the client to fund escrow. Feedback: ${reasonOf.get(String(winner._id)) || "n/a"}`,
      job: job._id,
      email: true,
    }),
    ...losers.map((b) =>
      notify(b.freelancer._id, {
        type: "not_selected",
        message: `Another freelancer was selected for "${job.title}". Feedback on your bid: ${reasonOf.get(String(b._id)) || "No feedback available."}`,
        job: job._id,
      })
    ),
    notify(job.client, {
      type: "freelancer_selected",
      message: `${winner.freelancer.name} was selected for "${job.title}". Please fund the escrow to start the work.`,
      job: job._id,
      email: true,
    }),
  ]);
}