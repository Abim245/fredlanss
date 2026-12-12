import mongoose from "mongoose";
const { Schema } = mongoose;

const submissionSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    freelancer: { type: Schema.Types.ObjectId, ref: "User", required: true },
    files: [{ url: String, publicId: String, name: String }],
    note: String,
    status: { type: String, enum: ["submitted", "approved", "revision_requested", "rejected"], default: "submitted" },
    clientFeedback: String,
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
export default mongoose.model("Submission", submissionSchema);