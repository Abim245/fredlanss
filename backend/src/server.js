import "./config/env.js";            // must stay the FIRST import (loads .env)
import http from "http";
import app from "./app.js";
import {connectDB } from "./config/db.js";
import { initSocket } from "./socket.js";
import { startScheduler } from "./jobs/scheduler.js";
console.log("JWT secrets set:", !!process.env.JWT_ACCESS_SECRET, !!process.env.JWT_REFRESH_SECRET);
await connectDB();
const server = http.createServer(app);   // Socket.IO needs the http server, not just `app`
initSocket(server);
startScheduler();
server.listen(process.env.PORT || 5000, () => console.log("Server running"));