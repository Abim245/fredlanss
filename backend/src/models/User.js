// REFERENCE ONLY: compare with YOUR model. The code relies on these field names.
import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["client", "freelancer", "admin"], default: "client" },
    skills: [{ type: String, lowercase: true, trim: true }], // stored lowercase!
    bio: String,
    bidRange: { min: Number, max: Number }, // kobo
    rating: { type: Number, default: 0 },
    completedJobs: { type: Number, default: 0 },
    walletBalance: { type: Number, default: 0 }, // kobo, NEW: needed for escrow releases
    refreshToken: { type: String, select: false },
  },
  { timestamps: true }
);
export default mongoose.model("User", userSchema);