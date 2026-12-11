import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getJob } from "../api/jobs";
import { formatNaira } from "../utils/money";
import {useAuth} from "../hooks/useAuth";
import StatusBanner from "../components/StatusBanner";
import BidForm from "../components/BidForm";
import BidList from "../components/BidList";
import FundEscrowPanel from "../components/FundEscrowPanel";
import EscrowSummary from "../components/EscrowSummary";

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getJob(id)
      .then((data) => {
        if (!cancelled) setJob(data);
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
  }, [id]);

  if (loading) return <p>Loading job...</p>;
  if (error)
    return (
      <div className="space-y-2">
        <p className="text-red-600">{error}</p>
        <Link to="/jobs" className="text-blue-600 underline text-sm">
          Back to jobs
        </Link>
      </div>
    );


  const myId = user.id ?? user._id;
  const ownerId = job.client?._id ?? job.client;
  const isOwner = user.role === "client" && myId === ownerId;
  const selectedId = job.selectedFreelancer?._id ?? job.selectedFreelancer;
  const isSelectedFreelancer =
    user.role === "freelancer" && myId === selectedId;
  const showEscrow = isOwner || isSelectedFreelancer;
  const ESCROW_STATUSES = [
    "in_progress",
    "submitted",
    "revision_requested",
    "completed",
    "disputed",
  ];

  return (
    <div className="space-y-6">
      <Link to="/jobs" className="text-blue-600 underline text-sm">
        ← Back to jobs
      </Link>

      <div className="bg-white p-6 rounded-lg shadow space-y-3">
        <h1 className="text-2xl font-semibold">{job.title}</h1>

        <StatusBanner status={job.status} role={user.role} />

        <div className="text-sm text-gray-700 flex flex-wrap gap-x-6 gap-y-1">
          <span>Price: {formatNaira(job.price)}</span>
          <span>Category: {job.category}</span>
          {job.deadline && (
            <span>Due {new Date(job.deadline).toLocaleDateString()}</span>
          )}
        </div>

        {job.skillsRequired?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {job.skillsRequired.map((skill) => (
              <span
                key={skill}
                className="text-xs bg-gray-100 px-2 py-1 rounded"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <p className="whitespace-pre-line text-gray-800">{job.description}</p>
      </div>


      {user.role === "freelancer" && job.status === "open" && (
        <BidForm jobId={job._id} />
      )}

      {isOwner && <BidList jobId={job._id} />}
      {isOwner && job.status === "awaiting_funding" && (
        <FundEscrowPanel job={job} />
      )}

      {showEscrow && ESCROW_STATUSES.includes(job.status) && (
        <EscrowSummary jobId={job._id} />
      )}
    </div>
  );
}
