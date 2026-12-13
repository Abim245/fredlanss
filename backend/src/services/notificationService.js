import Notification from "../models/Notification.js";
import User from "../models/User.js";
import { emitToUser } from "../socket.js";
import { sendEmail } from "../utils/sendEmailer.js";

// Notifications are a "nice to have": they must NEVER make a payment or a request fail,
// so both functions swallow their own errors.

export async function notify(userId, { type, message, job, email = false }) {
  try {
    const n = await Notification.create({ user: userId, type, message, job });
    emitToUser(userId, "notification", n);
    if (email) {
      const u = await User.findById(userId).select("email");
      if (u) sendEmail({ to: u.email, subject: "Fredlanss update", text: message });
    }
  } catch (err) {
    console.error("notify failed:", err.message);
  }
}

export async function notifyMany(userIds, { type, message, job, email = false }) {
  try {
    if (!userIds.length) return;
    const docs = await Notification.insertMany(
      userIds.map((user) => ({ user, type, message, job }))
    );
    docs.forEach((d) => emitToUser(d.user, "notification", d));
    if (email) {
      const users = await User.find({ _id: { $in: userIds } }).select("email");
      users.forEach((u) => sendEmail({ to: u.email, subject: "Fredlanss update", text: message }));
    }
  } catch (err) {
    console.error("notifyMany failed:", err.message);
  }
}