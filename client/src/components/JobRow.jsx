import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";
import MoneyBar from "./MoneyBar";
import { formatNaira } from "../utils/money";

export default function JobRow({ job }) {
  const poster = job.client?.name;

  return (
    <Link
      to={`/jobs/${job._id}`}
      className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-zinc-50 sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-5"
    >
      <div className="min-w-0 space-y-1.5">
        <h3 className="font-semibold text-zinc-900">{job.title}</h3>
        <p className="line-clamp-1 text-sm text-zinc-600">{job.description}</p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-zinc-500">
          {poster && <span>Posted by {poster}</span>}
          {job.category && <span>{job.category}</span>}
          {job.deadline && <span>Due {new Date(job.deadline).toLocaleDateString()}</span>}
        </div>
        <MoneyBar status={job.status} />
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2">
        <span className="text-lg font-semibold tabular-nums text-zinc-900">
          {formatNaira(job.price)}
        </span>
        <StatusBadge status={job.status} />
      </div>
    </Link>
  );
}