import { useState } from "react";
import { approveWork, requestRevision } from "../api/submissions";
import SubmissionCard from "./SubmissionCard";

export default function ReviewPanel({ job, submission, onDone }) {
  const [mode, setMode] = useState("idle"); // idle | confirmApprove | requestChanges
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function run(action) {
    setError("");
    setSubmitting(true);
    try {
      await action();
      onDone(); // reload the job and show whatever status the backend now reports
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <SubmissionCard submission={submission} />

      <div className="bg-white p-4 rounded shadow space-y-3">
        <h2 className="font-semibold">Review the work</h2>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
        )}

        {mode === "idle" && (
          <div className="flex gap-3">
            <button
              onClick={() => setMode("confirmApprove")}
              className="bg-green-600 text-white rounded px-4 py-2"
            >
              Approve work
            </button>
            <button
              onClick={() => setMode("requestChanges")}
              className="border rounded px-4 py-2"
            >
              Request changes
            </button>
          </div>
        )}

        {mode === "confirmApprove" && (
          <div className="space-y-3">
            <p className="text-sm text-gray-800">
              Approving releases the remaining 80% of the payment to the
              freelancer. This cannot be undone. Are you sure the work is
              complete?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => run(() => approveWork(job._id))}
                disabled={submitting}
                className="bg-green-600 text-white rounded px-4 py-2 disabled:opacity-50"
              >
                {submitting ? "Approving..." : "Yes, approve and release"}
              </button>
              <button
                onClick={() => setMode("idle")}
                disabled={submitting}
                className="border rounded px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {mode === "requestChanges" && (
          <div className="space-y-3">
            <textarea
              placeholder="Explain what needs to change"
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              className="w-full border rounded px-3 py-2"
            />
            <div className="flex gap-3">
              <button
                onClick={() => run(() => requestRevision(job._id, feedback.trim()))}
                disabled={submitting || !feedback.trim()}
                className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
              >
                {submitting ? "Sending..." : "Send feedback"}
              </button>
              <button
                onClick={() => setMode("idle")}
                disabled={submitting}
                className="border rounded px-4 py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}