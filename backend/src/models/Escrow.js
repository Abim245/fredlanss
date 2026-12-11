import mongoose from 'mongoose';
import { required } from 'zod/mini';
const { Schema } = mongoose;

const escrowSchema = new Schema(
  {
    job :{type : Schema.Types.ObjectId, ref: 'Job'}, 
    client:{type :String},
    freelancer:{type :String},
    totalAmount:{type :String},
    initialAmount :{type :String},
    remainingAmount :{type :String},
    platformFee:{type :String},
    status:{type : String, enum : ['pending_funding' , 'funded' ,
    'initial_released' , 'completed', 'refunded ', 'disputed'], required: true}, 
    paymentReference:{type :String},
    releasedAt_entries:{type :String},
  }
);



export default mongoose.model('Escrow', escrowSchema);