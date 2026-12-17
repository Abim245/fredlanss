import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../api/jobs";
import {useAuth} from "../hooks/useAuth";
import JobRow from "../components/JobRow";
import ListSkeleton from "../components/ListSkeleton";

const ACTIVE = ["awaiting_funding", "in_progress", "submitted", "revision_requested", "disputed"];

const FILTERS = [
  { key: "all", label: "All", test: () => true },
  { key: "open", label: "Open for bids", test: (j) => j.status === "open" },
  { key: "active", label: "In progress", test: (j) => ACTIVE.includes(j.status) },
  { key: "done", label: "Completed", test: (j) => j.status === "completed" },
];

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    getJobs()
      .then((data) => {
        if (!cancelled) setJobs(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load jobs.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const active = FILTERS.find((f) => f.key === filter);
  const q = query.trim().toLowerCase();

  const visible = jobs
    .filter(active.test)
    .filter(
      (j) =>
        !q ||
        j.title.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        (j.skillsRequired ?? []).some((s) => s.toLowerCase().includes(q))
    )
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Jobs</h1>
          <p className="mt-1 text-zinc-600">Browse what's on the platform right now.</p>
        </div>
        {user.role === "client" && (
          <Link to="/jobs/new" className="btn-primary">
            Post a job
          </Link>
        )}
      </header>

      <div className="space-y-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, description or skill"
          aria-label="Search jobs"
          className="input sm:max-w-sm"
        />
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {FILTERS.map((f) => {
            const selected = f.key === filter;
            return (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                aria-pressed={selected}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                  selected
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
                }`}
              >
                {f.label}{" "}
                <span className={selected ? "text-brand-100" : "text-zinc-400"}>
                  {jobs.filter(f.test).length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {loading && <ListSkeleton rows={5} />}

      {error && <p className="card p-6 text-center text-red-700">{error}</p>}

      {!loading && !error && visible.length === 0 && (
        <div className="card px-6 py-10 text-center">
          <p className="text-lg font-semibold text-zinc-900">
            {jobs.length === 0 ? "No jobs yet" : "No jobs match that"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-600">
            {jobs.length === 0
              ? "Jobs will appear here as clients post them."
              : "Try a different search or filter."}
          </p>
          {jobs.length > 0 && (
            <button
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="btn-secondary mt-5"
            >
              Clear search and filters
            </button>
          )}
          {jobs.length === 0 && user.role === "client" && (
            <Link to="/jobs/new" className="btn-primary mt-5">
              Post the first job
            </Link>
          )}
        </div>
      )}

      {!loading && !error && visible.length > 0 && (
        <div className="card divide-y divide-zinc-200 overflow-hidden">
          {visible.map((job) => (
            <JobRow key={job._id} job={job} />
          ))}
        </div>
      )}
    </div>
  );
}
