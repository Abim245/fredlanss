import Escrow from "../models/Escrow.js";
import Transaction from "../models/Transaction.js";
import Job from "../models/Job.js";
import User from "../models/User.js";
import Submission from "../models/Submission.js";
import Dispute from "../models/Dispute.js";
import AppError from "../utils/AppError.js";
import withTransaction from "../utils/withTransaction.js";
import { setJobStatus } from "../utils/stateMachine.js";
import { sameId } from "../utils/jobAccess.js";
import { initializeTransaction, verifyTransaction } from "./paymentService.js";
import { notify } from "./notificationService.js";

/*
 * HOW MONEY MOVES (read this once, it explains every function below)
 *
 *  Client pays TOTAL  ->  platform account (Paystack)      [funding]
 *  20% is credited to the freelancer's wallet immediately   [release_initial]
 *  80% stays "held" inside the escrow record
 *  Client approves  -> 80% (minus platform fee) credited    [release_final]
 *  Freelancer withdraws from wallet                         [payout]
 *
 * THREE SAFETY TOOLS used everywhere:
 *  1. ATOMIC CLAIM: findOneAndUpdate({ status: "X" }, { status: "Y" }).
 *     Only one request can win the change X -> Y, so money moves once.
 *  2. UNIQUE LEDGER REFERENCE: each money movement has a fixed reference
 *     (e.g. "<escrowId>:initial") and Transaction.reference is unique,
 *     so the database itself refuses a second release.
 *  3. TRANSACTION: escrow, wallet, ledger and job status change together or not at all.
 */

const INITIAL_PERCENT = 20;

export const splitAmount = (total) => {
  const initial = Math.round((total * INITIAL_PERCENT) / 100);
  return { initial, remaining: total - initial };
};
export const feeFor = (total) =>
  Math.round((total * (Number(process.env.PLATFORM_FEE_PERCENT) || 0)) / 100);

// ---------------------------------------------------------------- FUNDING

// Step 1: client asks to pay. We create the escrow record and a Paystack checkout link.
export async function initFunding({ jobId, clientId }) {
  const job = await Job.findById(jobId).populate("client", "email");
  if (!job) throw new AppError("Job not found", 404);
  if (!sameId(job.client, clientId)) throw new AppError("This is not your job", 403);
  if (job.status !== "awaiting_funding") {
    throw new AppError("This job is not waiting for funding", 409);
  }

  let escrow = await Escrow.findOne({ job: job._id });
  if (!escrow) {
    const { initial, remaining } = splitAmount(job.price);
    escrow = await Escrow.create({
      job: job._id,
      client: job.client._id,
      freelancer: job.selectedFreelancer,
      totalAmount: job.price,
      initialAmount: initial,
      remainingAmount: remaining,
      platformFee: feeFor(job.price),
      status: "pending_funding",
    });
  }
  if (escrow.status !== "pending_funding") throw new AppError("Escrow is already funded", 409);

  // A new reference per attempt. The escrow id travels in `metadata`,
  // and that is how we link the payment back to the escrow later.
  const reference = `esc_${escrow._id}_${Date.now()}`;
  escrow.paymentReference = reference;
  await escrow.save();

  const init = await initializeTransaction({
    email: job.client.email,
    amount: escrow.totalAmount,
    reference,
    metadata: { escrowId: String(escrow._id), jobId: String(job._id) },
    callbackUrl: `${process.env.CLIENT_URL}/payment/callback`,
  });
  return { authorizationUrl: init.authorization_url, reference };
}

// Step 2: payment succeeded. Called by the webhook AND by the verify endpoint.
// It is IDEMPOTENT: calling it 10 times for the same payment funds the escrow once.
export async function handleChargeSuccess(reference) {
  const tx = await verifyTransaction(reference);
  if (tx.status !== "success") return { ignored: "payment not successful" };

  const escrowId = tx.metadata?.escrowId;
  const existing = escrowId && (await Escrow.findById(escrowId));
  if (!existing) return { ignored: "no matching escrow" };

  // The amount paid must equal what we asked for.
  if (tx.amount !== existing.totalAmount || tx.currency !== (process.env.CURRENCY || "NGN")) {
    console.error(`Amount/currency mismatch for ${reference}`);
    return { ignored: "amount mismatch" };
  }

  const result = await withTransaction(async (session) => {
    // ATOMIC CLAIM: pending_funding -> funded (only the first caller wins)
    const escrow = await Escrow.findOneAndUpdate(
      { _id: escrowId, status: "pending_funding" },
      { status: "funded", paymentReference: reference, fundedAt: new Date() },
      { new: true, session }
    );
    if (!escrow) return null; // already processed

    await Transaction.create(
      [{ escrow: escrow._id, user: escrow.client, type: "funding", amount: escrow.totalAmount, reference }],
      { session }
    );

    // Release the first 20% to the freelancer's wallet.
    await User.updateOne(
      { _id: escrow.freelancer },
      { $inc: { walletBalance: escrow.initialAmount } },
      { session }
    );
    await Transaction.create(
      [{
        escrow: escrow._id,
        user: escrow.freelancer,
        type: "release_initial",
        amount: escrow.initialAmount,
        reference: `${escrow._id}:initial`, // unique: can never be released twice
      }],
      { session }
    );

    escrow.status = "initial_released";
    escrow.initialReleasedAt = new Date();
    await escrow.save({ session });

    const job = await Job.findById(escrow.job).session(session);
    setJobStatus(job, "in_progress"); // awaiting_funding -> in_progress
    await job.save({ session });
    return { escrow, job };
  });

  if (!result) {
    // Already funded. If it was a DIFFERENT reference, the client paid twice.
    if (existing.paymentReference !== reference) {
      console.warn(`POSSIBLE DUPLICATE PAYMENT ${reference} for escrow ${escrowId}: refund manually`);
      await Transaction.create({
        escrow: existing._id, user: existing.client, type: "funding",
        amount: tx.amount, reference, status: "duplicate",
      }).catch(() => {});
    }
    return { alreadyProcessed: true };
  }

  await notify(result.escrow.freelancer, {
    type: "funded",
    message: `Escrow funded for "${result.job.title}". 20% has been released to your wallet. You can start working.`,
    job: result.job._id,
    email: true,
  });
  await notify(result.escrow.client, {
    type: "funded",
    message: `Payment received for "${result.job.title}". The work has started.`,
    job: result.job._id,
  });
  return { funded: true };
}

// ---------------------------------------------------------------- FINAL RELEASE

// Client approves (or auto-approve after the deadline): release the remaining 80%.
export async function completeJob(jobId) {
  const result = await withTransaction(async (session) => {
    const job = await Job.findById(jobId).session(session);
    if (!job) throw new AppError("Job not found", 404);
    setJobStatus(job, "completed"); // throws unless the job is "submitted"

    // ATOMIC CLAIM: initial_released -> completed.
    // If a dispute froze the escrow ("disputed"), this returns null = money stays frozen.
    const escrow = await Escrow.findOneAndUpdate(
      { job: jobId, status: "initial_released" },
      { status: "completed", finalReleasedAt: new Date() },
      { new: true, session }
    );
    if (!escrow) throw new AppError("Escrow cannot be released right now", 409);

    const payout = escrow.remainingAmount - escrow.platformFee;
    await User.updateOne(
      { _id: escrow.freelancer },
      { $inc: { walletBalance: payout, completedJobs: 1 } },
      { session }
    );
    await Transaction.create(
      [{
        escrow: escrow._id,
        user: escrow.freelancer,
        type: "release_final",
        amount: payout,
        reference: `${escrow._id}:final`,
        meta: { platformFee: escrow.platformFee },
      }],
      { session }
    );
    await Submission.updateOne({ job: jobId, status: "submitted" }, { status: "approved" }, { session });
    await job.save({ session });
    return { job, escrow, payout };
  });

  await notify(result.escrow.freelancer, {
    type: "approved",
    message: `Work approved for "${result.job.title}". The remaining payment is in your wallet.`,
    job: result.job._id,
    email: true,
  });
  await notify(result.escrow.client, {
    type: "completed",
    message: `"${result.job.title}" is completed. Please leave a review.`,
    job: result.job._id,
  });
  return result;
}

// ---------------------------------------------------------------- DISPUTES

// Raising a dispute FREEZES the escrow (initial_released -> disputed).
// completeJob() can no longer release money because its claim needs "initial_released".
export async function openDispute({ job, userId, reason, evidence = [] }) {
  const dispute = await withTransaction(async (session) => {
    const escrow = await Escrow.findOneAndUpdate(
      { job: job._id, status: "initial_released" },
      { status: "disputed" },
      { new: true, session }
    );
    if (!escrow) throw new AppError("There is no active escrow to dispute", 409);

    const fresh = await Job.findById(job._id).session(session);
    setJobStatus(fresh, "disputed");
    await fresh.save({ session });

    const [created] = await Dispute.create(
      [{ job: job._id, escrow: escrow._id, raisedBy: userId, reason, evidence }],
      { session }
    );
    return created;
  });
  return dispute;
}

// Admin decides how the HELD money (the 80%) is shared.
//  full_refund  -> client gets all of it back, job cancelled
//  full_release -> freelancer gets all of it (minus fee), job completed
//  split        -> clientPercent to the client, the rest to the freelancer
// (The first 20% was already released to the freelancer and is not clawed back.)
export async function resolveDispute(disputeId, adminId, { resolution, clientPercent, adminNote }) {
  const result = await withTransaction(async (session) => {
    const patch = { status: "resolved", resolution, adminNote, resolvedBy: adminId, resolvedAt: new Date() };
    if (resolution === "split") patch.clientPercent = clientPercent;

    // ATOMIC CLAIM on the dispute: two admins can't resolve it twice.
    const dispute = await Dispute.findOneAndUpdate(
      { _id: disputeId, status: "open" },
      patch,
      { new: true, session }
    );
    if (!dispute) throw new AppError("Dispute not found or already resolved", 409);

    const job = await Job.findById(dispute.job).session(session);
    const current = await Escrow.findOne({ job: job._id }).session(session);
    const held = current.remainingAmount;

    let clientShare = 0;
    if (resolution === "full_refund") clientShare = held;
    else if (resolution === "split") clientShare = Math.round((held * clientPercent) / 100);
    const freelancerShare = held - clientShare;
    const refundedAll = freelancerShare === 0;

    const escrow = await Escrow.findOneAndUpdate(
      { job: job._id, status: "disputed" },
      { status: refundedAll ? "refunded" : "completed", finalReleasedAt: new Date() },
      { new: true, session }
    );
    if (!escrow) throw new AppError("Escrow is not in a disputed state", 409);

    const fee = Math.min(escrow.platformFee, freelancerShare);
    const freelancerPayout = freelancerShare - fee;

    if (clientShare > 0) {
      await User.updateOne({ _id: escrow.client }, { $inc: { walletBalance: clientShare } }, { session });
      await Transaction.create(
        [{ escrow: escrow._id, user: escrow.client, type: "refund", amount: clientShare, reference: `${escrow._id}:dispute-refund` }],
        { session }
      );
    }
    if (freelancerPayout > 0) {
      await User.updateOne(
        { _id: escrow.freelancer },
        { $inc: { walletBalance: freelancerPayout, completedJobs: refundedAll ? 0 : 1 } },
        { session }
      );
      await Transaction.create(
        [{ escrow: escrow._id, user: escrow.freelancer, type: "release_final", amount: freelancerPayout, reference: `${escrow._id}:dispute-release`, meta: { platformFee: fee } }],
        { session }
      );
    }

    setJobStatus(job, refundedAll ? "cancelled" : "completed"); // disputed -> ...
    await job.save({ session });
    return { dispute, job, escrow, clientShare, freelancerPayout };
  });

  const text = `The dispute on "${result.job.title}" was resolved (${resolution}).`;
  await notify(result.escrow.client, { type: "dispute_resolved", message: `${text} Refunded to your wallet: ${result.clientShare}`, job: result.job._id, email: true });
  await notify(result.escrow.freelancer, { type: "dispute_resolved", message: `${text} Added to your wallet: ${result.freelancerPayout}`, job: result.job._id, email: true });
  return result;
}