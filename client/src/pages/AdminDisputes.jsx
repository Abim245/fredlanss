import { useEffect, useState } from "react";
import { getDisputes } from "../api/disputes";
import DisputeCard from "../components/DisputeCard";

export default function AdminDisputes() {
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const refresh = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;
    getDisputes()
      .then((data) => {
        if (!cancelled) {
          setDisputes(data);
          setError("");
        }
      })
      .catch((err) => {
        if (!cancelled)
          setError(err.response?.data?.message || "Could not load disputes.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) return <p>Loading disputes...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  // Open cases first, they're the ones waiting for a decision
  const sorted = [...disputes].sort((a, b) => {
    if (a.status === b.status) return new Date(b.createdAt) - new Date(a.createdAt);
    return a.status === "open" ? -1 : 1;
  });
  const openCount = disputes.filter((d) => d.status === "open").length;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Disputes</h1>
      <p className="text-sm text-zinc-600">{openCount} waiting for a decision</p>

      {sorted.length === 0 && (
        <p className="text-zinc-600">No disputes. All quiet.</p>
      )}

      {sorted.map((d) => (
        <DisputeCard key={d._id} dispute={d} onResolved={refresh} />
      ))}
    </div>
  );
}