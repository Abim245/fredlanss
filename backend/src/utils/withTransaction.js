import mongoose from "mongoose";

// Runs `work(session)` as ONE all-or-nothing MongoDB transaction.
// Needs a replica set (MongoDB Atlas is one; a plain local mongod is not).
// Mongoose may re-run `work` on transient errors, so keep it free of side effects
// (no emails or notifications inside it: do those after it returns).
export default async function withTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } finally {
    session.endSession();
  }
}