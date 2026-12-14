import { useEffect, useState } from "react";
import { getEscrow } from "../api/escrow";
import { formatNaira } from "../utils/money";

export default function EscrowSummary({ jobId }) {
  const [escrow, setEscrow] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getEscrow(jobId)
      .then((data) => {
        if (!cancelled) setEscrow(data);
      })
      .catch((err) => {
        if (!cancelled)
          setError(
            err.response?.data?.message || "Could not load escrow details."
          );
      });
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  if (error) return <p className="text-sm text-red-600">{error}</p>;
  if (!escrow) return <p className="text-sm text-zinc-500">Loading escrow...</p>;

  return (
    <div className="card p-5 space-y-2">
      <div className="flex justify-between items-center">
        <h2 className="font-semibold">Escrow</h2>
        <span className="text-xs bg-zinc-100 px-2 py-1 rounded">
          {escrow.status?.replaceAll("_", " ")}
        </span>
      </div>
      <ul className="text-sm space-y-1">
        <li className="flex justify-between">
          <span>Total in escrow</span>
          <span>{formatNaira(escrow.totalAmount)}</span>
        </li>
        <li className="flex justify-between">
          <span>First release (20%)</span>
          <span>{formatNaira(escrow.initialAmount)}</span>
        </li>
        <li className="flex justify-between">
          <span>Final release (80%)</span>
          <span>{formatNaira(escrow.remainingAmount)}</span>
        </li>
        {escrow.platformFee != null && (
          <li className="flex justify-between text-zinc-600">
            <span>Platform fee</span>
            <span>{formatNaira(escrow.platformFee)}</span>
          </li>
        )}
      </ul>
    </div>
  );
}