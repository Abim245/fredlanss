import { useState } from "react";
import { placeBid } from "../api/jobs";
import { toKobo } from "../utils/money";

export default function BidForm({ jobId }) {
  const [proposal, setProposal] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (Number(price) <= 0) {
      setError("Your price must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await placeBid(jobId, {
        proposal: proposal.trim(),
        proposedPrice: toKobo(price),
      });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send your bid.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-green-50 text-green-800 p-4 rounded">
        Your bid has been sent. You'll be notified if you're selected.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow space-y-3">
      <h2 className="font-semibold">Send a bid</h2>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <textarea
        placeholder="Why are you a good fit for this job?"
        value={proposal}
        onChange={(e) => setProposal(e.target.value)}
        required
        rows={4}
        className="w-full border rounded px-3 py-2"
      />
      <input
        type="number"
        min="1"
        step="0.01"
        placeholder="Your price (₦)"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        required
        className="w-full border rounded px-3 py-2"
      />
      <button
        type="submit"
        disabled={submitting}
        className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
      >
        {submitting ? "Sending..." : "Send bid"}
      </button>
    </form>
  );
}