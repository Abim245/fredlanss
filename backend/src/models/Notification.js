import mongoose from "mongoose";
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: String,
    message: { type: String, required: true },
    job: { type: Schema.Types.ObjectId, ref: "Job" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);
export default mongoose.model("Notification", notificationSchema);