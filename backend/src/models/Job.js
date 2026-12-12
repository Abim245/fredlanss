import mongoose from "mongoose";
const { Schema } = mongoose;

const jobSchema = new Schema(
  {
    client: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: String,
    skillsRequired: [{ type: String, lowercase: true, trim: true }],
    price: { type: Number, required: true, min: 1 }, // kobo
    deadline: Date,
    attachments: [{ url: String, name: String }],
    status: {
      type: String,
      enum: ["open", "matching", "awaiting_funding", "in_progress", "submitted",
             "revision_requested", "completed", "disputed", "cancelled"],
      default: "open",
    },
    selectedFreelancer: { type: Schema.Types.ObjectId, ref: "User" },
    selectedBid: { type: Schema.Types.ObjectId, ref: "Bid" },
    bidDeadline: Date,                          // NEW
    revisionCount: { type: Number, default: 0 }, // NEW
  },
  { timestamps: true } // updatedAt is used by the scheduler
);
jobSchema.index({ status: 1, bidDeadline: 1 });
export default mongoose.model("Job", jobSchema);