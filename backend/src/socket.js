import { Server } from "socket.io";
import jwt from "jsonwebtoken";

let io;

// Called once from server.js. Each logged-in user joins a private room "user:<id>",
// so we can push an event to exactly one person.
export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL, credentials: true },
  });

  // Same JWT as the REST API.
  // Frontend: io(URL, { auth: { token: accessToken } })
  io.use((socket, next) => {
    try {
      const payload = jwt.verify(socket.handshake.auth?.token, process.env.JWT_ACCESS_SECRET);
      socket.userId = payload.id;
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => socket.join(`user:${socket.userId}`));
  return io;
}

// Send an event to one user (does nothing if they are offline or the socket isn't started).
export const emitToUser = (userId, event, payload) =>
  io?.to(`user:${String(userId)}`).emit(event, payload);