import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;


export function connectSocket() {
  return io(SOCKET_URL, {
    withCredentials: true,
    auth: (cb) => cb({ token: localStorage.getItem("accessToken") }),
  });
}