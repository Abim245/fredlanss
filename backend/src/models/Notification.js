import mongoose from 'mongoose';
const { Schema } = mongoose;

const notificationSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['message', 'update', 'alert'] },
    message: { type: String, required: true },
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    isRead: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  }
);



export default mongoose.model('Notification', notificationSchema);