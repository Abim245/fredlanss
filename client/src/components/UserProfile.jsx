import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUser, getUserReviews } from "../api/users";
import StarRating from "./StarRating";

// Public profile: /users/:id
export default function UserProfile() {
  const { id } = useParams();
  const [person, setPerson] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([getUser(id), getUserReviews(id)])
      .then(([u, r]) => {
        if (!cancelled) {
          setPerson(u);
          setReviews(r);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load this profile.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p>Loading profile...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  const isFreelancer = person.role === "freelancer";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/jobs" className="text-brand-700 underline text-sm">
        ← Back to jobs
      </Link>

      <div className="card p-5 sm:p-7 space-y-4">
        <div>
          <h1 className="text-2xl font-bold">{person.name}</h1>
          <p className="text-sm text-zinc-500 capitalize">
            {person.role} · member since {new Date(person.createdAt).toLocaleDateString()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 border-y border-zinc-200 py-4">
          <div>
            <p className="text-sm text-zinc-500">Rating</p>
            {reviews.length > 0 ? (
              <div className="flex items-center gap-2">
                <StarRating value={Math.round(person.rating)} readOnly />
                <span className="font-medium">{Number(person.rating).toFixed(1)}</span>
                <span className="text-sm text-zinc-500">({reviews.length})</span>
              </div>
            ) : (
              <p className="font-medium">No reviews yet</p>
            )}
          </div>
          <div>
            <p className="text-sm text-zinc-500">
              {isFreelancer ? "Jobs completed" : "Jobs completed as client"}
            </p>
            <p className="text-lg font-semibold tabular-nums">{person.completedJobs ?? 0}</p>
          </div>
        </div>

        {person.bio && <p className="whitespace-pre-line text-zinc-800">{person.bio}</p>}

        {person.skills?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {person.skills.map((s) => (
              <span key={s} className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-semibold">Reviews</h2>
        {reviews.length === 0 && <p className="text-sm text-zinc-600">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="card p-5 space-y-1">
            <div className="flex justify-between items-center gap-4">
              <StarRating value={r.rating} readOnly />
              <span className="text-xs text-zinc-500">
                {new Date(r.createdAt).toLocaleDateString()}
              </span>
            </div>
            {r.comment && <p className="text-sm text-zinc-800 whitespace-pre-line">{r.comment}</p>}
            <p className="text-xs text-zinc-500">
              {r.reviewer?.name ?? "A user"}
              {r.job?.title && ` · ${r.job.title}`}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}