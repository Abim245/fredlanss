import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob } from "../api/jobs";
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
import CloseBiddingPanel from "../components/CloseBiddingPanel";
import BidResults from "../components/BidResult";
import MyBidStatus from "../components/MybidStatus";
const ESCROW_STATUSES = [
  "in_progress",
  "submitted",
  "revision_requested",
  "completed",
  "disputed",
];

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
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

  const submission = job.latestSubmission ?? job.submission ?? null;
  const canSubmit =
    isSelectedFreelancer &&
    ["in_progress", "revision_requested"].includes(job.status);
  const canReview = isOwner && job.status === "submitted";
  const canDispute =
    (isOwner || isSelectedFreelancer) &&
    ["in_progress", "submitted", "revision_requested"].includes(job.status);

  const canRate =
    (isOwner || isSelectedFreelancer) && job.status === "completed";
  const myReview = (job.reviews ?? []).find(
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
    <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">{job.title}</h1>
    <StatusBadge status={job.status} />
  </div>

  <StatusBanner status={job.status} role={user.role} />

  <dl className="grid grid-cols-2 gap-4 border-y border-zinc-200 py-4 sm:grid-cols-3">
    <div>
      <dt className="text-sm text-zinc-500">Budget</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatNaira(job.price)}</dd>
    </div>
    <div>
      <dt className="text-sm text-zinc-500">Category</dt>
      <dd className="mt-0.5 font-medium">{job.category}</dd>
    </div>
    <div className="col-span-2 sm:col-span-1">
      <dt className="text-sm text-zinc-500">Deadline</dt>
      <dd className="mt-0.5 font-medium">
        {job.deadline ? new Date(job.deadline).toLocaleDateString() : "Not set"}
      </dd>
    </div>
  </dl>

  <MoneyBar status={job.status} />

  {job.skillsRequired?.length > 0 && (
    <div className="flex flex-wrap gap-2">
      {job.skillsRequired.map((skill) => (
        <span key={skill} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
          {skill}
        </span>
      ))}
    </div>
  )}

  <p className="max-w-prose whitespace-pre-line leading-relaxed text-zinc-800">{job.description}</p>
</div>

      {user.role === "freelancer" && job.status === "open" && (
        <BidForm jobId={job._id} />
      )}

      {isOwner && <BidList jobId={job._id} />}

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
        <ReviewForm jobId={job._id} otherName={otherName} existing={myReview} />
      )}
    </div>
  );
}
