import mongoose from 'mongoose';
const { Schema } = mongoose;

const disputeSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    raisedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reason: { type: String, required: true },
    evidence: [{ type: String }],
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    resolution: { type: String, enum: ['full_refund', 'split', 'full_release'] },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    createdAt: { type: Date, default: Date.now }
  }
);



export default mongoose.model('Dispute', disputeSchema);