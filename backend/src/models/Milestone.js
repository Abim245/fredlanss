import mongoose from 'mongoose';
const { Schema } = mongoose;

const milestoneSchema = new Schema(
  {
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    title: { type: String, required: true },
    deliverable: { type: String, required: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'submitted', 'approved', 'released'], default: 'pending' },
    dueDate: { type: Date, required: true }
  }
);



export default mongoose.model('Milestone', milestoneSchema);