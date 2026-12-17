import { Link } from "react-router-dom";

export default function Wordmark({ light = false }) {
  return (
    <Link to="/dashboard" className="flex items-center gap-2.5">
      <span className="flex h-2.5 w-8 gap-0.5" aria-hidden="true">
        <span className={`w-1/5 rounded-full ${light ? "bg-brand-200" : "bg-brand-700"}`} />
        <span className="w-4/5 rounded-full bg-amber-300" />
      </span>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          light ? "text-white" : "text-zinc-900"
        }`}
      >
        Escrow Marketplace
      </span>
    </Link>
  );
}