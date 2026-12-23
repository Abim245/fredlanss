import { useEffect, useState } from "react";
import { getMyBid } from "../api/jobs";

// Freelancer only. Shows the outcome of MY bid on this job, with the AI's feedback.
// Renders nothing if I haven't bid.
export default function MyBidStatus({ jobId, jobStatus }) {
  const [bid, setBid] = useState(null);

  // reload when the job status changes (e.g. open -> awaiting_funding after the AI chose)
  useEffect(() => {
    let cancelled = false;
    getMyBid(jobId)
      .then((b) => !cancelled && setBid(b))
      .catch(() => !cancelled && setBid(null));
    return () => {
      cancelled = true;
    };
  }, [jobId, jobStatus]);

  if (!bid) return null;

  const feedback = bid.aiReason && (
    <div className="rounded bg-white/60 p-3 mt-2 space-y-1">
      {bid.aiScore != null && (
        <p className="text-sm font-medium">AI match score: {Math.round(bid.aiScore)}/100</p>
      )}
      <p className="text-sm">{bid.aiReason}</p>
    </div>
  );

  if (bid.status === "selected") {
    return (
      <div className="card p-5 border-2 border-green-600 bg-green-50">
        <h2 className="font-semibold text-green-800">You were selected</h2>
        <p className="text-sm text-zinc-700">
          {jobStatus === "awaiting_funding"
            ? "The client is now funding the escrow. You can start once it is funded."
            : "Congratulations, this job is yours."}
        </p>
        {feedback}
      </div>
    );
  }

  if (bid.status === "rejected") {
    return (
      <div className="card p-5 bg-zinc-50">
        <h2 className="font-semibold">Not selected this time</h2>
        <p className="text-sm text-zinc-700">Here is the feedback on your bid.</p>
        {feedback}
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h2 className="font-semibold">Your bid is under review</h2>
      <p className="text-sm text-zinc-600">
        The AI picks a freelancer when bidding closes. You'll get a notification with the result.
      </p>
    </div>
  );
}