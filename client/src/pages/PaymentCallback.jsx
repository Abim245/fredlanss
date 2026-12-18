import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getEscrow, verifyPayment } from "../api/escrow";

const PAID = ["funded", "initial_released", "completed"];
const MAX_ATTEMPTS = 10;
const INTERVAL_MS = 3000;

export default function PaymentCallback() {
  const [searchParams] = useSearchParams();
  const reference = searchParams.get("reference");
  const jobId = sessionStorage.getItem("pendingFundingJobId");

  const [state, setState] = useState(jobId ? "checking" : "unknown");

  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;
    let attempts = 0;
    let timer;
        
    async function check() {
      attempts += 1;
      try {
        if (reference) await verifyPayment(reference); // funds the escrow if the webhook hasn't yet; safe to repeat
        const escrow = await getEscrow(jobId);
        if (cancelled) return;
        if (PAID.includes(escrow.status)) {
          sessionStorage.removeItem("pendingFundingJobId");
          setState("confirmed");
          return;
        }
      } catch {
        // network blip or webhook not processed yet: keep trying
      }
      if (cancelled) return;
      if (attempts >= MAX_ATTEMPTS) {
        setState("timeout");
        return;
      }
      timer = setTimeout(check, INTERVAL_MS);
    }

    check();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [jobId]);

  return (
    <div className="max-w-md mx-auto card p-6 space-y-3 text-center">
      {state === "checking" && (
        <>
          <h1 className="text-xl font-semibold">Confirming your payment...</h1>
          <p className="text-sm text-zinc-600">
            This usually takes a few seconds. Please don't close this page or
            pay again.
          </p>
        </>
      )}

      {state === "confirmed" && (
        <>
          <h1 className="text-xl font-semibold text-green-700">
            Payment confirmed
          </h1>
          <p className="text-sm text-zinc-600">
            Your escrow is funded and the work can begin.
          </p>
          <Link
            to={`/jobs/${jobId}`}
            className="inline-block bg-blue-600 text-white rounded px-4 py-2"
          >
            Go to the job
          </Link>
        </>
      )}

      {state === "timeout" && (
        <>
          <h1 className="text-xl font-semibold">Still confirming</h1>
          <p className="text-sm text-zinc-600">
            We haven't received confirmation yet. This can take a little longer.
            Please <strong>don't pay again</strong>. Check the job page in a
            minute.
          </p>
          <Link to={`/jobs/${jobId}`} className="text-brand-700 underline">
            Go to the job
          </Link>
        </>
      )}

      {state === "unknown" && (
        <>
          <h1 className="text-xl font-semibold">Nothing to confirm</h1>
          <p className="text-sm text-zinc-600">
            We couldn't tell which job this payment was for.
          </p>
          <Link to="/jobs" className="text-brand-700 underline">
            Back to jobs
          </Link>
        </>
      )}

      {reference && (
        <p className="text-xs text-zinc-400">Payment reference: {reference}</p>
      )}
    </div>
  );
}