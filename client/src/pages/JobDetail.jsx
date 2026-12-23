import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob, getMyBid, getSubmission, getJobDispute, getJobReviews } from "../api/jobs";
import { formatNaira } from "../utils/money";
import { useAuth } from "../hooks/useAuth";
import StatusBanner from "../components/StatusBanner";
import BidForm from "../components/BidForm";
import BidList from "../components/BidList";
import FundEscrowPanel from "../components/FundEscrowPanel";
import EscrowSummary from "../components/EscrowSummary";
import SubmitWorkForm from "../components/SubmitWorkForm";
import ReviewPanel from "../components/ReviewPanel";
import SubmissionCard from "../components/SubmissionCard";
import RaiseDisputeForm from "../components/RaiseDisputeForm";
import ReviewForm from "../components/ReviewForm";
import StatusBadge from "../components/StatusBadge";
import MoneyBar from "../components/MoneyBar";
import MyBidStatus from "../components/MybidStatus";
import DisputePanel from "../components/DisputePanel";

const ESCROW_STATUSES = [
  "in_progress",
  "submitted",
  "revision_requested",
  "completed",
  "disputed",
];

// statuses in which a submission can exist
const SUBMISSION_STATUSES = ["submitted", "revision_requested", "completed", "disputed"];

export default function JobDetail() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const [job, setJob] = useState(null);
  const [myBid, setMyBid] = useState(null); // freelancer: my own bid on this job
  const [submission, setSubmission] = useState(null); // latest submission
  const [dispute, setDispute] = useState(null); // latest dispute on this job
  const [reviews, setReviews] = useState([]); // reviews written on this job
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    getJob(id)
      .then((data) => {
        if (!cancelled) {
          setJob(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load this job.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  // Freelancers: load MY bid (status + AI feedback). Runs again whenever the job reloads.
  useEffect(() => {
    if (!job || user.role !== "freelancer") return;
    let cancelled = false;
    getMyBid(job._id)
      .then((b) => !cancelled && setMyBid(b))
      .catch(() => !cancelled && setMyBid(null));
    return () => {
      cancelled = true;
    };
  }, [job, user]);

  // Client and the selected freelancer: load the latest submission (files, note, feedback).
  useEffect(() => {
    if (!job || !SUBMISSION_STATUSES.includes(job.status)) return;
    const myId = user.id ?? user._id;
    const ownerId = job.client?._id ?? job.client;
    const selectedId = job.selectedFreelancer?._id ?? job.selectedFreelancer;
    if (user.role !== "admin" && myId !== ownerId && myId !== selectedId) return;
    let cancelled = false;
    getSubmission(job._id)
      .then((s) => !cancelled && setSubmission(s))
      .catch(() => !cancelled && setSubmission(null));
    return () => {
      cancelled = true;
    };
  }, [job, user]);

  // Dispute (client, selected freelancer, admin): exists only if one was ever raised.
  useEffect(() => {
    if (!job || !["disputed", "completed", "cancelled"].includes(job.status)) return;
    const myId = user.id ?? user._id;
    const ownerId = job.client?._id ?? job.client;
    const selectedId = job.selectedFreelancer?._id ?? job.selectedFreelancer;
    if (user.role !== "admin" && myId !== ownerId && myId !== selectedId) return;
    let cancelled = false;
    getJobDispute(job._id)
      .then((d) => !cancelled && setDispute(d))
      .catch(() => !cancelled && setDispute(null));
    return () => {
      cancelled = true;
    };
  }, [job, user]);

  // Reviews on this job: tells ReviewForm whether I have already rated.
  useEffect(() => {
    if (!job || job.status !== "completed") return;
    const myId = user.id ?? user._id;
    const ownerId = job.client?._id ?? job.client;
    const selectedId = job.selectedFreelancer?._id ?? job.selectedFreelancer;
    if (myId !== ownerId && myId !== selectedId) return;
    let cancelled = false;
    getJobReviews(job._id)
      .then((r) => !cancelled && setReviews(r))
      .catch(() => !cancelled && setReviews([]));
    return () => {
      cancelled = true;
    };
  }, [job, user]);

  // When a job completes, jobs-done and rating changed: reload MY user so the numbers are fresh.
  useEffect(() => {
    if (job?.status === "completed") refreshUser?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job?.status]);

  if (loading) return <p>Loading job...</p>;
  if (error)
    return (
      <div className="space-y-2">
        <p className="text-red-600">{error}</p>
        <Link to="/jobs" className="text-brand-700 underline text-sm">
          Back to jobs
        </Link>
      </div>
    );

  const myId = user.id ?? user._id;
  const ownerId = job.client?._id ?? job.client;
  const selectedId = job.selectedFreelancer?._id ?? job.selectedFreelancer;

  const isOwner = user.role === "client" && myId === ownerId;
  const isSelectedFreelancer =
    user.role === "freelancer" && myId === selectedId;
  const showEscrow = isOwner || isSelectedFreelancer;

  const canSubmit =
    isSelectedFreelancer &&
    ["in_progress", "revision_requested"].includes(job.status);
  const canReview = isOwner && job.status === "submitted";
  const canDispute =
    (isOwner || isSelectedFreelancer) &&
    ["in_progress", "submitted", "revision_requested"].includes(job.status);

  const canRate =
    (isOwner || isSelectedFreelancer) && job.status === "completed";
  const myReview = reviews.find(
    (r) => (r.reviewer?._id ?? r.reviewer) === myId,
  );
  const otherName = isOwner ? job.selectedFreelancer?.name : job.client?.name;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/jobs" className="text-brand-700 underline text-sm">
        ← Back to jobs
      </Link>

      <div className="card space-y-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {job.title}
          </h1>
          <StatusBadge status={job.status} />
        </div>

        <StatusBanner status={job.status} role={user.role} />

        <dl className="grid grid-cols-2 gap-4 border-y border-zinc-200 py-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-zinc-500">Budget</dt>
            <dd className="mt-0.5 text-lg font-semibold tabular-nums">
              {formatNaira(job.price)}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500">Category</dt>
            <dd className="mt-0.5 font-medium">{job.category}</dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-sm text-zinc-500">Deadline</dt>
            <dd className="mt-0.5 font-medium">
              {job.deadline
                ? new Date(job.deadline).toLocaleDateString()
                : "Not set"}
            </dd>
          </div>
        </dl>

        <MoneyBar status={job.status} />

        {job.skillsRequired?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {job.skillsRequired.map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <p className="max-w-prose whitespace-pre-line leading-relaxed text-zinc-800">
          {job.description}
        </p>
      </div>

      <DisputePanel dispute={dispute} />

      {user.role === "admin" && submission && (
        <SubmissionCard submission={submission} title="Submitted work" />
      )}

      {/* Freelancer: bid form until they bid, then the status of their bid */}
      {user.role === "freelancer" && job.status === "open" && !myBid && (
        <BidForm jobId={job._id} onSent={refresh} />
      )}
      {user.role === "freelancer" && myBid && (
        <MyBidStatus bid={myBid} jobStatus={job.status} />
      )}

      {/* Client: close-bidding panel + bids (plain, then AI-scored) */}
      {isOwner && <BidList job={job} onChanged={refresh} />}

      {isOwner && job.status === "awaiting_funding" && (
        <FundEscrowPanel job={job} />
      )}

      {showEscrow && ESCROW_STATUSES.includes(job.status) && (
        <EscrowSummary key={job.status} jobId={job._id} />
      )}

      {isSelectedFreelancer &&
        job.status === "revision_requested" &&
        submission?.clientFeedback && (
          <div className="bg-yellow-50 text-yellow-900 p-4 rounded text-sm">
            <p className="font-medium">The client asked for changes:</p>
            <p className="whitespace-pre-line mt-1">
              {submission.clientFeedback}
            </p>
          </div>
        )}

      {canSubmit && (
        <SubmitWorkForm
          jobId={job._id}
          resubmitting={job.status === "revision_requested"}
          onSubmitted={refresh}
        />
      )}

      {canReview && (
        <ReviewPanel job={job} submission={submission} onDone={refresh} />
      )}

      {isSelectedFreelancer && job.status === "submitted" && (
        <SubmissionCard submission={submission} title="Your submission" />
      )}
      {canDispute && <RaiseDisputeForm jobId={job._id} onRaised={refresh} />}
      {canRate && (
        <ReviewForm jobId={job._id} otherName={otherName} existing={myReview} onSaved={refresh} />
      )}
    </div>
  );
}