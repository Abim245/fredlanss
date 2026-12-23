import { useState } from "react";
import { selectFreelancer } from "../api/jobs";

// Client only. Shown on the job page while the job is "open" (or "matching").
// bidCount = number of bids the client can currently see.
export default function CloseBiddingPanel({ job, bidCount, onDone }) {
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");

  if (job.status === "matching") {
    return (
      <div className="card p-5">
        <p className="font-medium">The AI is reviewing the bids...</p>
        <p className="text-sm text-zinc-600">This takes a few seconds. Refresh the page if it doesn't update.</p>
      </div>
    );
  }
  if (job.status !== "open") return null;

  async function handleClose() {
    setError("");
    setWorking(true);
    try {
      await selectFreelancer(job._id);
      onDone(); // reload the job and the bids
    } catch (err) {
      setError(err.response?.data?.message || "Could not close bidding.");
      setConfirming(false);
    } finally {
      setWorking(false);
    }
  }

  return (
    <div className="card p-5 space-y-3">
      <div>
        <h2 className="font-semibold">Bidding is open</h2>
        <p className="text-sm text-zinc-600">
          {bidCount} {bidCount === 1 ? "bid" : "bids"} so far.
          {job.bidDeadline &&
            ` Bidding closes automatically on ${new Date(job.bidDeadline).toLocaleString()}.`}
        </p>
      </div>

      {!confirming && (
        <button
          onClick={() => setConfirming(true)}
          disabled={bidCount === 0}
          className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
        >
          Close bidding and let the AI choose
        </button>
      )}
      {bidCount === 0 && !confirming && (
        <p className="text-xs text-zinc-500">You need at least one bid first.</p>
      )}

      {confirming && (
        <div className="space-y-3">
          <p className="text-sm text-zinc-800">
            This stops new freelancers from applying and asks the AI to pick one
            freelancer from the {bidCount} {bidCount === 1 ? "bid" : "bids"}. You
            can't undo this.
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleClose}
              disabled={working}
              className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
            >
              {working ? "The AI is choosing..." : "Yes, close bidding"}
            </button>
            <button
              onClick={() => setConfirming(false)}
              disabled={working}
              className="border rounded px-4 py-2"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}