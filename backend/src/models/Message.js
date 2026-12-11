import mongoose from 'mongoose';
const { Schema } = mongoose;

const messageSchema = new Schema(
 {
    job: { type: Schema.Types.ObjectId, ref: 'Job' },
    sender: { type: Schema.Types.ObjectId, ref: 'User' },
    text: { type: String, required: true },
    attachments: [{ type: String }],
    createdAt: { type: Date, default: Date.now }
 }
);



export default mongoose.model('Message', messageSchema);