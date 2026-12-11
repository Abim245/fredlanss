import { useState } from "react";
import { createReview } from "../api/reviews";
import StarRating from "./StarRating";

export default function ReviewForm({ jobId, otherName, existing }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (existing) {
    return (
      <div className="bg-white p-4 rounded shadow space-y-2">
        <h2 className="font-semibold">Your review of {otherName}</h2>
        <StarRating value={existing.rating} readOnly />
        {existing.comment && (
          <p className="text-sm text-gray-800 whitespace-pre-line">
            {existing.comment}
          </p>
        )}
      </div>
    );
  }

  if (done) {
    return (
      <div className="bg-green-50 text-green-800 p-4 rounded text-sm">
        Thanks for your review. It helps other people on the platform.
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (rating < 1) return setError("Choose a rating from 1 to 5 stars.");

    setError("");
    setSubmitting(true);
    try {
      await createReview(jobId, { rating, comment: comment.trim() });
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.message || "Could not send your review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow space-y-3">
      <h2 className="font-semibold">
        How was working with {otherName ?? "the other person"}?
      </h2>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <StarRating value={rating} onChange={setRating} />

      <textarea
        placeholder="Add a comment (optional)"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        maxLength={500}
        className="w-full border rounded px-3 py-2"
      />

      <button
        type="submit"
        disabled={submitting}
        className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
      >
        {submitting ? "Sending..." : "Submit review"}
      </button>
    </form>
  );
}