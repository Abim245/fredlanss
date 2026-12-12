import mongoose from "mongoose";
const { Schema } = mongoose;

const disputeSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    escrow: { type: Schema.Types.ObjectId, ref: "Escrow" },
    raisedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true, maxlength: 3000 },
    evidence: [String],
    status: { type: String, enum: ["open", "resolved"], default: "open" },
    resolution: { type: String, enum: ["full_refund", "split", "full_release"] },
    clientPercent: Number, // only for "split"
    adminNote: String,
    resolvedBy: { type: Schema.Types.ObjectId, ref: "User" },
    resolvedAt: Date,
  },
  { timestamps: true }
);
export default mongoose.model("Dispute", disputeSchema);