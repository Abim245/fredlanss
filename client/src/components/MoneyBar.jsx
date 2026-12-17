// Reads only the job's status. It never calculates money; the backend does that.
const HELD = {
  first: "bg-brand-600",
  second: "bg-amber-300",
  text: "20% released, 80% held",
};

const STATES = {
  awaiting_funding: { first: "bg-zinc-200", second: "bg-zinc-200", text: "Not funded yet" },
  in_progress: HELD,
  submitted: HELD,
  revision_requested: HELD,
  completed: { first: "bg-brand-600", second: "bg-brand-600", text: "Fully released" },
  disputed: { first: "bg-brand-600", second: "bg-red-300", text: "Frozen during dispute" },
};

export default function MoneyBar({ status, caption = true }) {
  const state = STATES[status];
  if (!state) return null; // open, matching and cancelled jobs have no money in escrow

  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-1.5 w-28 gap-0.5" aria-hidden="true">
        <span className={`w-1/5 rounded-full ${state.first}`} />
        <span className={`w-4/5 rounded-full ${state.second}`} />
      </div>
      {caption && <span className="text-xs text-zinc-500">{state.text}</span>}
    </div>
  );
}