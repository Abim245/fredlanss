import mongoose from 'mongoose';
const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['donor', 'hospital', 'bloodbank', 'admin'], required: true },
    skills: [{ type: String }],
    bio: { type: String, maxlength: 200 },
    bidRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: Infinity }
    },
    refreshToken: { type: String },
    createdAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);



export default mongoose.model('User', userSchema);