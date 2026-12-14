import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getJobs } from "../api/jobs";
import { getDisputes } from "../api/disputes";
import {useAuth} from "../hooks/useAuth";
import JobRow from "../components/JobRow";
import ListSkeleton from "../components/ListSkeleton";

const idOf = (x) => x?._id ?? x;
const byRecent = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
const recent = (list) => [...list].sort(byRecent).slice(0, 5);

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const CTA = {
  client: { to: "/jobs/new", label: "Post a job" },
  freelancer: { to: "/jobs", label: "Browse all jobs" },
  admin: { to: "/admin/disputes", label: "Review disputes" },
};

// What each person has to do, decided by the job's status
const TODO = {
  client: {
    awaiting_funding: "Fund the escrow so the work can start",
    submitted: "Review the submitted work",
  },
  freelancer: {
    in_progress: "Start the work and submit it when it's ready",
    revision_requested: "The client asked for changes",
  },
};

function Section({ title, action, children }) {
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold text-zinc-900">{title}</h2>
        {action && (
          <Link to={action.to} className="text-sm font-medium text-brand-700 hover:underline">
            {action.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function List({ children }) {
  return <div className="card divide-y divide-zinc-200 overflow-hidden">{children}</div>;
}

function Empty({ title, text, action }) {
  return (
    <div className="card px-6 py-10 text-center">
      <p className="text-lg font-semibold text-zinc-900">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-sm text-zinc-600">{text}</p>
      {action && (
        <Link to={action.to} className="btn-primary mt-5">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const role = user.role;
  const myId = user.id ?? user._id;

  const [jobs, setJobs] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    Promise.all([getJobs(), role === "admin" ? getDisputes() : []])
      .then(([jobList, disputeList]) => {
        if (cancelled) return;
        setJobs(jobList);
        setDisputes(disputeList);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Could not load your jobs.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [role]);

  // ⚠️ ASSUMPTION: GET /jobs returns every job and we filter in the browser.
  // The guide says it supports filters and pagination, so ask for a "mine" filter.
  const mine =
    role === "client"
      ? jobs.filter((j) => idOf(j.client) === myId)
      : role === "freelancer"
      ? jobs.filter((j) => idOf(j.selectedFreelancer) === myId)
      : jobs;

  const attention = mine
    .filter((j) => TODO[role]?.[j.status])
    .map((job) => ({ job, action: TODO[role][job.status] }));

  const openDisputes = disputes.filter((d) => d.status === "open");

  const sections = [];
  if (role === "client") {
    sections.push({
      title: "Your jobs",
      jobs: recent(mine),
      empty: {
        title: "You haven't posted a job yet",
        text: "Describe what you need and set a price. Matching freelancers are notified and send you bids.",
        action: CTA.client,
      },
    });
  }
  if (role === "freelancer") {
    sections.push({
      title: "Open for bids",
      jobs: recent(jobs.filter((j) => j.status === "open")),
      empty: {
        title: "No open jobs right now",
        text: "New jobs appear here as clients post them. Keep your skills and price range up to date so the right ones find you.",
        action: { to: "/profile", label: "Update your profile" },
      },
    });
    if (mine.length > 0) sections.push({ title: "Your work", jobs: recent(mine) });
  }
  if (role === "admin") {
    sections.push({
      title: "Recent jobs",
      jobs: recent(jobs),
      empty: { title: "No jobs yet", text: "Jobs will show up here once clients start posting." },
    });
  }

  const waiting = role === "admin" ? openDisputes.length : attention.length;
  const plural = (n, one, many) => (n === 1 ? one : many);
  const summary =
    role === "admin"
      ? waiting
        ? `${waiting} ${plural(waiting, "dispute is", "disputes are")} waiting for your decision.`
        : "No disputes are waiting. All quiet."
      : role === "client"
      ? waiting
        ? `${waiting} ${plural(waiting, "job needs", "jobs need")} your attention.`
        : "Nothing is waiting on you right now."
      : waiting
      ? `You have ${waiting} ${plural(waiting, "job", "jobs")} to work on.`
      : "Nothing is waiting on you. Find your next job below.";

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            {greeting()}, {user.name.split(" ")[0]}.
          </h1>
          {!loading && !error && <p className="mt-1 text-zinc-600">{summary}</p>}
        </div>
        <Link to={CTA[role].to} className="btn-primary">
          {CTA[role].label}
        </Link>
      </header>

      {loading && <ListSkeleton rows={4} />}

      {error && (
        <div className="card p-6 text-center">
          <p className="text-red-700">{error}</p>
          <button onClick={() => window.location.reload()} className="btn-secondary mt-4">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {attention.length > 0 && (
            <Section title="Waiting on you">
              <List>
                {attention.map(({ job, action }) => (
                  <Link
                    key={job._id}
                    to={`/jobs/${job._id}`}
                    className="flex items-center justify-between gap-4 border-l-4 border-amber-400 px-4 py-4 transition-colors hover:bg-amber-50/60 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-zinc-900">{job.title}</p>
                      <p className="text-sm text-zinc-600">{action}</p>
                    </div>
                    <span className="shrink-0 text-sm font-medium text-brand-700">Open</span>
                  </Link>
                ))}
              </List>
            </Section>
          )}

          {role === "admin" && openDisputes.length > 0 && (
            <Section title="Waiting for your decision" action={{ to: "/admin/disputes", label: "Open the queue" }}>
              <List>
                {openDisputes.slice(0, 3).map((d) => (
                  <Link
                    key={d._id}
                    to="/admin/disputes"
                    className="block border-l-4 border-amber-400 px-4 py-4 transition-colors hover:bg-amber-50/60 sm:px-5"
                  >
                    <p className="font-medium text-zinc-900">{d.job?.title ?? "A job"}</p>
                    <p className="mt-0.5 line-clamp-2 text-sm text-zinc-600">{d.reason}</p>
                    <p className="mt-1 text-xs text-zinc-500">Raised by {d.raisedBy?.name ?? "a user"}</p>
                  </Link>
                ))}
              </List>
            </Section>
          )}

          {sections.map((s) =>
            s.jobs.length > 0 ? (
              <Section key={s.title} title={s.title} action={{ to: "/jobs", label: "See all jobs" }}>
                <List>
                  {s.jobs.map((job) => (
                    <JobRow key={job._id} job={job} />
                  ))}
                </List>
              </Section>
            ) : s.empty ? (
              <Section key={s.title} title={s.title}>
                <Empty {...s.empty} />
              </Section>
            ) : null
          )}
        </>
      )}
    </div>
  );
}