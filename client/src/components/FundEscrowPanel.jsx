import { useState } from "react";
import { fundEscrow } from "../api/escrow";
import { formatNaira } from "../utils/money";

export default function FundEscrowPanel({ job }) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  
  const initial = Math.round(job.price * 0.2);
  const remaining = job.price - initial;

  async function handleFund() {
    setError("");
    setSubmitting(true);
    try {
      const { authorizationUrl } = await fundEscrow(job._id);
      if (!authorizationUrl) throw new Error("No payment link returned.");


      sessionStorage.setItem("pendingFundingJobId", job._id);
      window.location.href = authorizationUrl;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not start the payment. Please try again."
      );
      setSubmitting(false); 
    }
  }

  return (
    <div className="bg-white p-4 rounded shadow space-y-3">
      <h2 className="font-semibold">Fund the escrow</h2>
      <p className="text-sm text-gray-700">
        You pay the full job price now. The money is held safely and released in
        two stages:
      </p>

      <ul className="text-sm space-y-1">
        <li className="flex justify-between">
          <span>Released to the freelancer when work starts (20%)</span>
          <span>{formatNaira(initial)}</span>
        </li>
        <li className="flex justify-between">
          <span>Released only when you approve the work (80%)</span>
          <span>{formatNaira(remaining)}</span>
        </li>
        <li className="flex justify-between font-medium border-t pt-1">
          <span>Job price</span>
          <span>{formatNaira(job.price)}</span>
        </li>
      </ul>

      <p className="text-xs text-gray-500">
        The final amount is shown on the payment page.
      </p>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <button
        onClick={handleFund}
        disabled={submitting}
        className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
      >
        {submitting ? "Redirecting to payment..." : "Fund escrow"}
      </button>
    </div>
  );
}