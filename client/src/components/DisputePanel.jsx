// Shown to the client, the freelancer and the admin on the job page once a dispute exists.
// `dispute` comes from GET /jobs/:id/dispute.
const outcomeText = (d) => {
  if (d.resolution === "full_refund")
    return "The held payment was refunded to the client in full.";
  if (d.resolution === "full_release")
    return "The held payment was released to the freelancer in full.";
  if (d.resolution === "split")
    return `The held payment was split: ${d.clientPercent}% to the client and the rest to the freelancer.`;
  return "";
};

export default function DisputePanel({ dispute }) {
  if (!dispute) return null;
  const open = dispute.status === "open";

  return (
    <div
      className={`card p-5 space-y-3 ${
        open ? "border-2 border-yellow-500 bg-yellow-50" : "bg-zinc-50"
      }`}
    >
      <div className="flex justify-between items-start gap-4">
        <h2 className="font-semibold">{open ? "Dispute open" : "Dispute resolved"}</h2>
        <span
          className={`text-xs rounded-full px-3 py-1 ${
            open ? "bg-yellow-100 text-yellow-900" : "bg-green-100 text-green-800"
          }`}
        >
          {open ? "Waiting for an admin" : "Closed"}
        </span>
      </div>

      {open && (
        <p className="text-sm text-zinc-700">
          Payments on this job are frozen until an admin decides. You'll be
          notified when it is resolved.
        </p>
      )}

      <div>
        <p className="text-xs text-zinc-500">
          Opened by {dispute.raisedBy?.name ?? "a participant"} on{" "}
          {new Date(dispute.createdAt).toLocaleDateString()}
        </p>
        <p className="text-sm text-zinc-800 whitespace-pre-line mt-1">{dispute.reason}</p>
      </div>

      {dispute.evidence?.length > 0 && (
        <ul className="text-sm space-y-1">
          {dispute.evidence.map((url, i) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noreferrer" className="text-brand-700 underline">
                Evidence file {i + 1}
              </a>
            </li>
          ))}
        </ul>
      )}

      {!open && (
        <div className="rounded bg-white p-3 space-y-1">
          <p className="text-sm font-medium">{outcomeText(dispute)}</p>
          {dispute.adminNote && (
            <p className="text-sm text-zinc-700">Admin note: {dispute.adminNote}</p>
          )}
        </div>
      )}
    </div>
  );
}