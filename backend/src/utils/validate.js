import mongoose from "mongoose";
import AppError from "./AppError.js";

export function requireFields(body, fields) {
  const missing = fields.filter(
    (f) => body?.[f] === undefined || body[f] === null || body[f] === ""
  );
  if (missing.length) {
    throw new AppError(`Missing required field(s): ${missing.join(", ")}`, 400);
  }
}

export function assertObjectId(id, label = "id") {
  if (!mongoose.isValidObjectId(id)) throw new AppError(`Invalid ${label}`, 400);
}

// Money is ALWAYS a positive whole number in the smallest unit (kobo).
export function assertMoney(value, label = "amount") {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) {
    throw new AppError(`${label} must be a positive whole number (in kobo)`, 400);
  }
  return n;
}