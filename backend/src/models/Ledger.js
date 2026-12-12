import mongoose from "mongoose";
const { Schema } = mongoose;

// The LEDGER. Never update or delete rows, only add.
const ledgerSchema = new Schema(
  {
    escrow: { type: Schema.Types.ObjectId, ref: "Escrow" }, // not set for wallet payouts
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, enum: ["funding", "release_initial", "release_final", "refund", "payout"], required: true },
    amount: { type: Number, required: true },
    // UNIQUE: this is what makes double payments impossible at database level
    reference: { type: String, required: true, unique: true },
    status: { type: String, enum: ["success", "pending", "failed", "duplicate"], default: "success" },
    meta: Schema.Types.Mixed,
  },
  { timestamps: true }
);
export default mongoose.model("Ledger", ledgerSchema);