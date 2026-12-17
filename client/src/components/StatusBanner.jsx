const MESSAGES = {
  open: {
    client: "Your job is open. Matching freelancers have been notified and can send bids.",
    freelancer: "This job is open for bids.",
  },
  matching: {
    client: "Bids are being evaluated. A freelancer will be selected soon.",
    freelancer: "Bids are being evaluated.",
  },
  awaiting_funding: {
    client: "A freelancer has been selected. Fund the escrow to start the work.",
    freelancer: "You may have been selected. Work starts once the client funds the escrow.",
  },
  in_progress: {
    client: "Escrow is funded and work has started.",
    freelancer: "Escrow is funded. You can start working.",
  },
  submitted: {
    client: "Work has been submitted. Review it and approve or request changes.",
    freelancer: "Your work is submitted and waiting for the client's review.",
  },
  revision_requested: {
    client: "You asked for changes. Waiting for the freelancer to resubmit.",
    freelancer: "The client asked for changes. Update your work and resubmit.",
  },
  completed: {
    client: "Job completed. The final payment has been released.",
    freelancer: "Job completed. The final payment has been released to you.",
  },
  disputed: {
    client: "This job is under dispute. Payments are frozen until an admin decides.",
    freelancer: "This job is under dispute. Payments are frozen until an admin decides.",
  },
  cancelled: {
    client: "This job was cancelled.",
    freelancer: "This job was cancelled.",
  },
};

export default function StatusBanner({ status, role }) {
  const text = MESSAGES[status]?.[role] ?? MESSAGES[status]?.client;
  if (!text) return null;

  return (
    <div className="bg-brand-50 text-brand-900 text-sm p-3 rounded">
      <span className="font-medium">{status.replaceAll("_", " ")}:</span> {text}
    </div>
  );
}