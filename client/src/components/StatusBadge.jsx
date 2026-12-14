const BADGES = {
  open: ["Open", "bg-brand-50 text-brand-800"],
  matching: ["Reviewing bids", "bg-zinc-100 text-zinc-700"],
  awaiting_funding: ["Awaiting funding", "bg-amber-50 text-amber-800"],
  in_progress: ["In progress", "bg-sky-50 text-sky-800"],
  submitted: ["Submitted", "bg-indigo-50 text-indigo-800"],
  revision_requested: ["Changes requested", "bg-orange-50 text-orange-800"],
  completed: ["Completed", "bg-brand-100 text-brand-900"],
  disputed: ["In dispute", "bg-red-50 text-red-800"],
  cancelled: ["Cancelled", "bg-zinc-100 text-zinc-500"],
};

export default function StatusBadge({ status }) {
  const [label, style] = BADGES[status] ?? [
    status?.replaceAll("_", " ") ?? "Unknown",
    "bg-zinc-100 text-zinc-700",
  ];

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${style}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}