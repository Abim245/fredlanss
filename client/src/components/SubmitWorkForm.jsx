import { useState } from "react";
import { submitWork } from "../api/submissions";
import { ALLOWED, MAX_FILES, MAX_MB, validateFiles as validate } from "../utils/files";



export default function SubmitWorkForm({ jobId, resubmitting, onSubmitted }) {
  const [note, setNote] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleFiles(e) {
    const picked = Array.from(e.target.files);
    setFiles(picked);
    setError(validate(picked));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const problem = validate(files);
    if (problem) return setError(problem);
    if (files.length === 0 && !note.trim()) {
      return setError("Add a note or attach at least one file.");
    }

    setError("");
    setSubmitting(true);
    try {
      await submitWork(jobId, { note: note.trim(), files });
      onSubmitted(); // reload the job: the backend moves it to "submitted"
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit your work.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-5 space-y-3">
      <h2 className="font-semibold">
        {resubmitting ? "Resubmit your work" : "Submit your work"}
      </h2>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>
      )}

      <textarea
        placeholder="Describe what you're delivering"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={4}
        className="input"
      />

      <div>
        <input
          type="file"
          multiple
          accept={ALLOWED.map((e) => `.${e}`).join(",")}
          onChange={handleFiles}
          className="text-sm"
        />
        <p className="text-xs text-zinc-500 mt-1">
          Up to {MAX_FILES} files, {MAX_MB} MB each ({ALLOWED.join(", ")}).
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || Boolean(error)}
        className="btn-primary"
      >
        {submitting ? "Uploading..." : "Submit work"}
      </button>
    </form>
  );
}