import mongoose from 'mongoose';
const { Schema } = mongoose;

const ledgerSchema = new Schema(
  {
    escrow: { type: Schema.Types.ObjectId, ref: 'Escrow' },
    type: { type: String, enum: ['funding', 'release_initial', 'release_final', 'refund', 'payout'], required: true },
    amount: { type: String, required: true },
    reference: { type: String, required: true },
    status: { type: String, enum: ['pending', 'completed', 'failed'], required: true },
    createdAt: { type: Date, default: Date.now }
  }
);



export default mongoose.model('Ledger', ledgerSchema);