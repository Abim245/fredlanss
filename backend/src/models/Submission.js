import mongoose from 'mongoose';
const { Schema } = mongoose;

const submissionSchema = new Schema(
  {
   job: { type: Schema.Types.ObjectId, ref: 'Job' },
   freelancer: { type: Schema.Types.ObjectId, ref: 'User' },
   files: [{ type: String }],
   note: { type: String },
   status: { type: String, enum: ['submitted', 'approved', 'revision_requested', 'rejected'] },
   clientFeedback: { type: String },
   submittedAt: { type: Date, default: Date.now }
  }
);

export default mongoose.model('Submission', submissionSchema);

