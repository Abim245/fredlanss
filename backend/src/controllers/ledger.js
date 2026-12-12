import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import withTransaction from "../utils/withTransaction.js";
import { assertMoney } from "../utils/validate.js";

// GET /api/wallet
export const getWallet = asyncHandler(async (req, res) => {
  const transactions = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, balance: req.user.walletBalance, transactions });
});

// POST /api/wallet/withdraw  { amount }
// The balance check and the subtraction are ONE atomic operation, so two quick requests
// can't both spend the same money. This version only RECORDS the request (status "pending").
export const withdraw = asyncHandler(async (req, res) => {
  const amount = assertMoney(req.body.amount);

  const tx = await withTransaction(async (session) => {
    const updated = await User.findOneAndUpdate(
      { _id: req.user._id, walletBalance: { $gte: amount } }, // the guard
      { $inc: { walletBalance: -amount } },
      { new: true, session }
    );
    if (!updated) throw new AppError("Insufficient balance", 400);
    const [created] = await Transaction.create(
      [{ user: req.user._id, type: "payout", amount, reference: `payout_${req.user._id}_${Date.now()}`, status: "pending" }],
      { session }
    );
    return created;
  });
  res.status(201).json({ success: true, message: "Withdrawal requested", transaction: tx });
});