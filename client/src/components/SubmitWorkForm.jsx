import { useState } from "react";
import { submitWork } from "../api/submissions";

const ALLOWED = ["pdf", "zip", "png", "jpg", "jpeg", "doc", "docx"];
const MAX_FILES = 5;
const MAX_MB = 10;

function validate(files) {
  if (files.length > MAX_FILES) return `Attach at most ${MAX_FILES} files.`;
  for (const f of files) {
    const ext = f.name.split(".").pop().toLowerCase();
    if (!ALLOWED.includes(ext)) {
      return `"${f.name}" is not allowed. Accepted: ${ALLOWED.join(", ")}.`;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      return `"${f.name}" is larger than ${MAX_MB} MB.`;
    }
  }
  return "";
}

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
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow space-y-3">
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
          Up to {MAX_FILES} files, {MAX_MB} MB each ({ALLOWED.join(", ")}).
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || Boolean(error)}
        className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
      >
        {submitting ? "Uploading..." : "Submit work"}
      </button>
    </form>
  );
}