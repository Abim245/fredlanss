import mongoose from "mongoose";
const { Schema } = mongoose;

const escrowSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true, unique: true },
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    totalAmount: { type: Number, required: true },
    initialAmount: { type: Number, required: true },   // 20%
    remainingAmount: { type: Number, required: true }, // 80%
    platformFee: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending_funding", "funded", "initial_released", "completed", "refunded", "disputed"],
      default: "pending_funding",
    },
    paymentReference: { type: String, unique: true, sparse: true },
    fundedAt: Date,
    initialReleasedAt: Date,
    finalReleasedAt: Date,
  },
  { timestamps: true }
);
export default mongoose.model("Escrow", escrowSchema);