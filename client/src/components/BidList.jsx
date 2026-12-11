import { useEffect, useState } from "react";
import { getBids } from "../api/jobs";
import { formatNaira } from "../utils/money";
import StarRating from "./StarRating";

export default function BidList({ jobId }) {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getBids(jobId)
      .then((data) => {
        if (!cancelled) setBids(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load bids.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  if (loading) return <p>Loading bids...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-3">
      <h2 className="font-semibold">Bids ({bids.length})</h2>

      {bids.length === 0 && (
        <p className="text-gray-600 text-sm">No bids yet.</p>
      )}

      {bids.map((bid) => (
        <div key={bid._id} className="bg-white p-4 rounded shadow">
          <div className="flex justify-between gap-4">
            <span className="font-medium">
              {bid.freelancer?.name ?? "Freelancer"}
            </span>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">
              {bid.status}
            </span>
            {bid.freelancer?.rating != null && (
              <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                <StarRating
                  value={Math.round(bid.freelancer.rating)}
                  readOnly
                />
                <span>
                  {Number(bid.freelancer.rating).toFixed(1)}
                  {bid.freelancer.completedJobs != null &&
                    ` · ${bid.freelancer.completedJobs} jobs completed`}
                </span>
              </div>
            )}
          </div>
          <p className="text-sm text-gray-700 mt-2">{bid.proposal}</p>
          <p className="text-sm mt-2">{formatNaira(bid.proposedPrice)}</p>

          {bid.aiScore != null && (
            <p className="text-xs text-gray-500 mt-2">
              AI score: {bid.aiScore}
              {bid.aiReason ? ` — ${bid.aiReason}` : ""}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
