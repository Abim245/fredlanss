import { useEffect, useState } from "react";
import { getWallet, withdraw } from "../api/wallet";
import { formatNaira, toKobo } from "../utils/money";

// sign: +1 money coming in, -1 money going out
const TYPES = {
  funding: { label: "Escrow payment", sign: -1 },
  release_initial: { label: "Upfront payment (20%)", sign: 1 },
  release_final: { label: "Final payment", sign: 1 },
  refund: { label: "Refund", sign: 1 },
  payout: { label: "Withdrawal", sign: -1 },
};

export default function Wallet() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    getWallet()
      .then((d) => {
        if (!cancelled) {
          setData(d);
          setLoadError("");
        }
      })
      .catch((err) => {
        if (!cancelled) setLoadError(err.response?.data?.message || "Could not load your wallet.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  async function handleWithdraw(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    const kobo = toKobo(amount);
    if (!Number.isInteger(kobo) || kobo <= 0) {
      return setError("Enter an amount greater than zero.");
    }
    if (kobo > data.balance) return setError("That is more than your balance.");

    setSubmitting(true);
    try {
      await withdraw(kobo);
      setAmount("");
      setMessage("Withdrawal requested.");
      setReloadKey((k) => k + 1);
    } catch (err) {
      setError(err.response?.data?.message || "Could not request the withdrawal.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading your wallet...</p>;
  if (loadError) return <p className="text-red-600">{loadError}</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Wallet</h1>

      <div className="card p-5 space-y-1">
        <p className="text-sm text-zinc-600">Available balance</p>
        <p className="text-3xl font-semibold">{formatNaira(data.balance)}</p>
      </div>

      <form onSubmit={handleWithdraw} className="card p-5 space-y-3">
        <h2 className="font-semibold">Withdraw</h2>
        <div className="flex gap-3">
          <input
            type="number"
            min="1"
            step="any"
            placeholder="Amount in naira"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-blue-600 text-white rounded px-4 py-2 disabled:opacity-50"
          >
            {submitting ? "Requesting..." : "Withdraw"}
          </button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {message && <p className="text-sm text-green-700">{message}</p>}
        <p className="text-xs text-zinc-500">
          Withdrawals are recorded as pending for now. Payouts to a bank account are not automatic yet.
        </p>
      </form>

      <div className="card p-5 space-y-3">
        <h2 className="font-semibold">Transactions</h2>
        {data.transactions.length === 0 && (
          <p className="text-sm text-zinc-600">No transactions yet.</p>
        )}
        <ul className="divide-y">
          {data.transactions.map((t) => {
            const info = TYPES[t.type] ?? { label: t.type, sign: 1 };
            const incoming = info.sign > 0;
            return (
              <li key={t._id} className="py-3 flex justify-between items-center gap-4">
                <div>
                  <p className="text-sm font-medium">{info.label}</p>
                  <p className="text-xs text-zinc-500">
                    {new Date(t.createdAt).toLocaleString()}
                    {t.status !== "success" && ` · ${t.status}`}
                  </p>
                </div>
                <p className={incoming ? "text-green-700 font-medium" : "text-zinc-800 font-medium"}>
                  {incoming ? "+" : "-"}
                  {formatNaira(t.amount)}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}