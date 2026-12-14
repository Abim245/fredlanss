import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;


export function connectSocket() {
  return io(SOCKET_URL, {
    withCredentials: true,
    // A function, so every (re)connection sends the CURRENT token, not a stale one
    auth: (cb) => cb({ token: localStorage.getItem("accessToken") }),
  });
}