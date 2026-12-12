import mongoose from "mongoose";
const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    proposal: { type: String, required: true, maxlength: 3000 },
    proposedPrice: Number,
    status: { type: String, enum: ["pending", "shortlisted", "selected", "rejected"], default: "pending" },
    aiScore: Number,
    aiReason: String,
  },
  { timestamps: true }
);
applicationSchema.index({ job: 1, freelancer: 1 }, { unique: true }); // one application per freelancer per job
export default mongoose.model("Application", applicationSchema);