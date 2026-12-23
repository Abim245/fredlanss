// Freelancer only. Shows the outcome of MY bid on this job, with the AI's feedback.
// JobDetail loads the bid (getMyBid) and passes it in, so this component only displays it.
export default function MyBidStatus({ bid, jobStatus }) {
  if (!bid) return null;

  const feedback = bid.aiReason && (
    <div className="rounded bg-white/70 p-3 mt-2 space-y-1">
      {bid.aiScore != null && (
        <p className="text-sm font-medium">
          AI match score: {Math.round(bid.aiScore)}/100
        </p>
      )}
      <p className="text-sm">{bid.aiReason}</p>
    </div>
  );

  if (bid.status === "selected") {
    // Once work has started, the escrow panels take over.
    if (!["open", "matching", "awaiting_funding"].includes(jobStatus)) return null;
    return (
      <div className="card p-5 border-2 border-green-600 bg-green-50">
        <h2 className="font-semibold text-green-800">You were selected</h2>
        <p className="text-sm text-zinc-700">
          The client is now funding the escrow. You can start once it is funded.
        </p>
        {feedback}
      </div>
    );
  }

  if (bid.status === "rejected") {
    return (
      <div className="card p-5 bg-zinc-50">
        <h2 className="font-semibold">Not selected this time</h2>
        <p className="text-sm text-zinc-700">Here is the feedback on your bid.</p>
        {feedback}
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h2 className="font-semibold">Your bid is under review</h2>
      <p className="text-sm text-zinc-600">
        The AI picks a freelancer when bidding closes. You'll get a notification
        with the result.
      </p>
    </div>
  );
}