import mongoose from 'mongoose';
const { Schema } = mongoose;

const reviewSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    reviewer: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewee: { type: Schema.Types.ObjectId, ref: 'User' },
    rating: { type: Number, min: 1, max: 5 },
    comment: { type: String, maxlength: 200 },
    createdAt: { type: Date, default: Date.now }
  }
);



export default mongoose.model('Review', reviewSchema);