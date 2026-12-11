import { useState } from "react";
import { raiseDispute } from "../api/disputes";
import { ALLOWED, MAX_FILES, MAX_MB, validateFiles } from "../utils/files";

export default function RaiseDisputeForm({ jobId, onRaised }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleFiles(e) {
    const picked = Array.from(e.target.files);
    setFiles(picked);
    setError(validateFiles(picked));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (reason.trim().length < 10) {
      return setError("Please explain what went wrong (at least 10 characters).");
    }
    const problem = validateFiles(files);
    if (problem) return setError(problem);

    setError("");
    setSubmitting(true);
    try {
      await raiseDispute(jobId, { reason: reason.trim(), files });
      onRaised(); 
    } catch (err) {
      setError(err.response?.data?.message || "Could not raise the dispute.");
      setSubmitting(false);
    }
  }

  if (!open) {
    return (
      <div className="bg-white p-4 rounded shadow flex items-center justify-between gap-4">
        <p className="text-sm text-gray-700">
          Something wrong with this job that you can't resolve together?
        </p>
        <button
          onClick={() => setOpen(true)}
          className="border border-red-300 text-red-700 rounded px-4 py-2 text-sm whitespace-nowrap"
        >
          Raise a dispute
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow space-y-3">
      <h2 className="font-semibold">Raise a dispute</h2>

      <p className="text-sm bg-yellow-50 text-yellow-900 p-3 rounded">
        Raising a dispute <strong>freezes the escrow</strong>. No money can be
        released to anyone until an admin reviews the case and decides the
        outcome. Try talking to the other person first if you haven't.
      </p>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <textarea
        placeholder="Explain what went wrong. Be specific and factual."
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
        rows={5}
        className="w-full border rounded px-3 py-2"
      />

      <div>
        <input
          type="file"
          multiple
          accept={ALLOWED.map((e) => `.${e}`).join(",")}
          onChange={handleFiles}
          className="text-sm"
        />
        <p className="text-xs text-gray-500 mt-1">
          Evidence is optional: screenshots, documents, agreements. Up to{" "}
          {MAX_FILES} files, {MAX_MB} MB each.
        </p>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting || Boolean(error)}
          className="bg-red-600 text-white rounded px-4 py-2 disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit dispute"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={submitting}
          className="border rounded px-4 py-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}