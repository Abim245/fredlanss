import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBids } from "../api/jobs";
import { formatNaira } from "../utils/money";
import StarRating from "./StarRating";
import CloseBiddingPanel from "./CloseBiddingPanel";
import BidResults from "./BidResult";

// Client view of the bids on one job.
//  - while bidding is open: plain list + the "Close bidding" panel
//  - after the AI has scored them: the scored results (AI pick first, with reasons)
export default function BidList({ job, onChanged }) {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // reload when the job's status changes (e.g. after bidding is closed)
  useEffect(() => {
    let cancelled = false;
    getBids(job._id)
      .then((data) => {
        if (!cancelled) {
          setBids(data);
          setError("");
        }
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
  }, [job._id, job.status]);

  if (loading) return <p>Loading bids...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const scored = bids.some((b) => b.aiScore != null);

  return (
    <div className="space-y-4">
      <CloseBiddingPanel job={job} bidCount={bids.length} onDone={onChanged} />

      {scored ? (
        <BidResults bids={bids} />
      ) : (
        <div className="space-y-3">
          <h2 className="font-semibold">Bids ({bids.length})</h2>

          {bids.length === 0 && (
            <p className="text-zinc-600 text-sm">No bids yet.</p>
          )}

          {bids.map((bid) => (
            <div key={bid._id} className="card p-5">
              <div className="flex justify-between gap-4">
                {bid.freelancer?._id ? (
                  <Link to={`/users/${bid.freelancer._id}`} className="font-medium text-brand-700 underline">
                    {bid.freelancer?.name ?? "Freelancer"}
                  </Link>
                ) : (
                  <span className="font-medium">{bid.freelancer?.name ?? "Freelancer"}</span>
                )}
                <span className="text-xs bg-zinc-100 px-2 py-1 rounded">
                  {bid.status}
                </span>
              </div>
              {bid.freelancer?.rating != null && (
                <div className="flex items-center gap-2 mt-1 text-xs text-zinc-600">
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
              <p className="text-sm text-zinc-700 mt-2 whitespace-pre-line">
                {bid.proposal}
              </p>
              {bid.proposedPrice != null && (
                <p className="text-sm mt-2">{formatNaira(bid.proposedPrice)}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}