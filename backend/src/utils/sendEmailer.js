import nodemailer from "nodemailer";

let transporter;
// Emails must never break a request, so this function never throws.
export async function sendEmail({ to, subject, text }) {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return; // email not configured
    transporter ??= nodemailer.createTransport({
      service: "gmail", // use an app password, not your real password
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
    });
    await transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
  } catch (err) {
    console.error("Email failed:", err.message);
  }
}