import mongoose, { SchemaType } from 'mongoose';
const { Schema } = mongoose;

const applicationSchema = new Schema(
  {
    job: {type: Schema.Types.ObjectId, ref: 'Job'},
    freelancer: {type: Schema.Types.ObjectId, ref: 'User'},
    proposal: {type: String, required: true},
    proposedPrice: {type: String, required: true},
    status: { type: String, enum: ['pending','shortlisted', 'selected','rejected'], required: true},
    aiScore: {type: String},
    aiReason: {type: String},
  }
);



export default mongoose.model('Application', applicationSchema);