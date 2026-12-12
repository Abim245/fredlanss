import axios from "axios";
import crypto from "crypto";

// Thin wrapper around Paystack. Amounts are in kobo (NGN) all the way through.
const paystack = () =>
  axios.create({
    baseURL: "https://api.paystack.co",
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    timeout: 15000,
  });

export async function initializeTransaction({ email, amount, reference, metadata, callbackUrl }) {
  const { data } = await paystack().post("/transaction/initialize", {
    email,
    amount,
    reference,
    metadata,
    callback_url: callbackUrl,
  });
  return data.data; // { authorization_url, access_code, reference }
}

// ALWAYS ask Paystack directly whether a payment really succeeded.
// Never believe the frontend, and don't rely on the webhook body alone.
export async function verifyTransaction(reference) {
  const { data } = await paystack().get(`/transaction/verify/${encodeURIComponent(reference)}`);
  return data.data; // { status, amount, currency, reference, metadata }
}

// Paystack signs the RAW request body with your secret key (HMAC SHA512).
export function isValidSignature(rawBody, signature) {
  if (!rawBody || !signature) return false;
  const expected = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}