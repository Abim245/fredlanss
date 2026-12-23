import { useState } from "react";
import { Link } from "react-router-dom";
import { resolveDispute } from "../api/disputes";

const OUTCOMES = [
  { value: "full_refund", label: "Refund the client in full" },
  { value: "split", label: "Split the held payment" },
  { value: "full_release", label: "Pay the freelancer in full" },
];

const labelFor = (value) => OUTCOMES.find((o) => o.value === value)?.label ?? value;

export default function DisputeCard({ dispute, onResolved }) {
  const [choice, setChoice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [percent, setPercent] = useState("50");
 
  const jobId = dispute.job?._id ?? dispute.job;
  const jobTitle = dispute.job?.title ?? "View job";
  const raisedBy = dispute.raisedBy?.name ?? "A user";
  const raisedByRole = dispute.raisedBy?.role;
  const evidence = dispute.evidence ?? [];
  const isOpen = dispute.status === "open";

  async function handleResolve() {
    setError("");
    setSubmitting(true);
    try {
      await resolveDispute(dispute._id, {
        resolution: choice,
        ...(choice === "split" && { clientPercent: Number(percent) }),
      });      
      onResolved(); 
    } catch (err) {
      setError(err.response?.data?.message || "Could not resolve this dispute.");
      setSubmitting(false);
    }
  }

  return (
    <div className="card p-5 space-y-3">
      <div className="flex justify-between items-start gap-4">
        <div>
          <Link
            to={`/jobs/${jobId}`}
            className="font-semibold text-brand-700 underline"
          >
            {jobTitle}
          </Link>
          <p className="text-xs text-zinc-500 mt-1">
            Raised by {raisedBy}
            {raisedByRole ? ` (${raisedByRole})` : ""} ·{" "}
            {new Date(dispute.createdAt).toLocaleString()}
          </p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded whitespace-nowrap ${
            isOpen ? "bg-red-100 text-red-800" : "bg-zinc-100"
          }`}
        >
          {isOpen ? "open" : `resolved: ${labelFor(dispute.resolution)}`}
        </span>
      </div>

      <p className="text-sm text-zinc-800 whitespace-pre-line">{dispute.reason}</p>

      {evidence.length > 0 && (
        <ul className="text-sm space-y-1">
          {evidence.map((file, i) => {
            const url = typeof file === "string" ? file : file.url;
            const name =
              (typeof file === "object" && file.name) || `Evidence ${i + 1}`;
            return (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-700 underline"
                >
                  {name}
                </a>
              </li>
            );
          })}
        </ul>
      )}
      {choice === "split" && (
      <label className="block text-sm">
      Percent of the held payment that goes back to the client
      <input
      type="number"
      min="1"
      max="99"
      value={percent}
      onChange={(e) => setPercent(e.target.value)}
      className="border rounded px-2 py-1 ml-2 w-20"
      />
      %
      </label>
      )}
      {isOpen && (
        <div className="border-t pt-3 space-y-3">
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
          )}

          {!confirming ? (
            <>
              <p className="text-sm font-medium">Decide the outcome</p>
              <div className="space-y-2">
                {OUTCOMES.map((o) => (
                  <label key={o.value} className="flex items-start gap-2 text-sm">
                    <input
                      type="radio"
                      name={`outcome-${dispute._id}`}
                      value={o.value}
                      checked={choice === o.value}
                      onChange={() => setChoice(o.value)}
                      className="mt-1"
                    />
                    <span>
                      <span className="font-medium">{o.label}.</span>{" "}
                      <span className="text-zinc-600">{o.help}</span>
                    </span>
                  </label>
                ))}
              </div>
              <button
                onClick={() => setConfirming(true)}
                disabled={!choice}
                className="btn-dark"
              >
                Review decision
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-zinc-800">
                You are about to resolve this dispute as{" "}
                <strong>{labelFor(choice)}</strong>. Money will move and this
                cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={handleResolve}
                  disabled={submitting}
                  className="btn-danger"
                >
                  {submitting ? "Resolving..." : "Confirm and resolve"}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  disabled={submitting}
                  className="btn-secondary"
                >
                  Back
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}