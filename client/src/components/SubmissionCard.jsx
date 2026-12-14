export default function SubmissionCard({ submission, title = "Submitted work" }) {
  if (!submission) return null;

  const files = submission.files ?? [];

  return (
    <div className="card p-5 space-y-3">
      <h2 className="font-semibold">{title}</h2>

      {submission.note && (
        <p className="text-sm text-zinc-800 whitespace-pre-line">
          {submission.note}
        </p>
      )}

      {files.length > 0 ? (
        <ul className="text-sm space-y-1">
          {files.map((file, i) => {
            // files may be plain URLs or { url, name } objects
            const url = typeof file === "string" ? file : file.url;
            const name =
              (typeof file === "object" && file.name) ||
              decodeURIComponent(url.split("/").pop() || `File ${i + 1}`);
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
      ) : (
        <p className="text-sm text-zinc-500">No files attached.</p>
      )}
    </div>
  );
}