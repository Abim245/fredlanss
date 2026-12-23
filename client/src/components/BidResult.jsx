import { Link } from "react-router-dom";
import { formatNaira } from "../utils/money";

// Client view of the bids AFTER the AI has scored them.
// bids come from GET /jobs/:id/bids (freelancer is populated: name, skills, rating, completedJobs).
const rank = (a, b) => {
  if (a.status === "selected") return -1;
  if (b.status === "selected") return 1;
  return (b.aiScore ?? -1) - (a.aiScore ?? -1);
};

export default function BidResults({ bids }) {
  const sorted = [...bids].sort(rank);

  return (
    <div className="space-y-3">
      <h2 className="font-semibold">Bids and AI review</h2>
      {sorted.map((bid) => {
        const chosen = bid.status === "selected";
        const f = bid.freelancer || {};
        return (
          <div
            key={bid._id}
            className={`card p-5 space-y-3 ${chosen ? "border-2 border-green-600" : ""}`}
          >
            <div className="flex justify-between items-start gap-4">
              <div>
                {f._id ? (
                  <Link to={`/users/${f._id}`} className="font-semibold text-brand-700 underline">
                    {f.name ?? "Freelancer"}
                  </Link>
                ) : (
                  <p className="font-semibold">{f.name ?? "Freelancer"}</p>
                )}
                <p className="text-xs text-zinc-500">
                  Rating {f.rating ? Number(f.rating).toFixed(1) : "none yet"} ·{" "}
                  {f.completedJobs ?? 0} completed{" "}
                  {f.completedJobs === 1 ? "job" : "jobs"}
                </p>
              </div>
              {chosen ? (
                <span className="text-xs font-medium rounded-full bg-green-100 text-green-800 px-3 py-1">
                  AI pick
                </span>
              ) : (
                <span className="text-xs rounded-full bg-zinc-100 text-zinc-600 px-3 py-1">
                  Not selected
                </span>
              )}
            </div>

            {f.skills?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {f.skills.map((s) => (
                  <span key={s} className="text-xs bg-zinc-100 rounded px-2 py-0.5">
                    {s}
                  </span>
                ))}
              </div>
            )}

            <p className="text-sm text-zinc-800 whitespace-pre-line">{bid.proposal}</p>
            {bid.proposedPrice != null && (
              <p className="text-sm">Proposed price: {formatNaira(bid.proposedPrice)}</p>
            )}

            {bid.aiScore != null && (
              <div className="rounded bg-zinc-50 p-3 space-y-1">
                <p className="text-sm font-medium">
                  AI match score: {Math.round(bid.aiScore)}/100
                </p>
                {bid.aiReason && <p className="text-sm text-zinc-700">{bid.aiReason}</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}