import { useEffect, useState } from "react";
import { data, Link } from "react-router-dom";
import { getJobs } from "../api/jobs";
import { formatNaira } from "../utils/money";
import { useAuth } from "../hooks/useAuth";

export default function Jobs() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getJobs()
      .then((data) => {
        if (!cancelled) setJobs(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load jobs");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p>Loading jobs....</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Jobs</h1>

      {jobs.length === 0 && (
        <p className="text-gray-600">
          No jobs yet.{" "}
          {user.role === "client" && (
            <Link to="/jobs/new" className="text-blue-600">
              Post your first job
            </Link>
          )}
        </p>
      )}

      {jobs.map((job) => (
        <Link
          key={job._id}
          to={`/jobs/${job._id}`}
          className="block bg-white p-4 rounded shadow hover:shadow-md"
        >
          <div className="flex justify-between items-start gap-4">
            <h2 className="font-semibold">{job.title}</h2>
            <span className="text-xs bg-gray-100 px-2 py-1 rounded whitespace-nowrap">
              {job.status?.replaceAll("_", " ")}
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-1 line-clamp-2">{job.description}</p>
          <div className="mt-2 text-sm flex gap-4 text-gray-700">
             <span>{formatNaira(job.price)}</span>
             {job.deadline && (
                <span>Due {new Date(job.deadline).toLocaleDateString()}</span>
             )}
          </div>
        </Link>
      ))}
    </div>
  );
}
