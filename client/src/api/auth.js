// import api from "./axios.js";

// export const loginRequest = async (email, password) => {
//     const res = await api.post("/auth/login", { email, password});
//     return { accessToken: res.data.accessToken, user: res.data.user };
// }

// export const registerRequest = async (form) => {
//    const res = await api.post("/auth/register", form);
//    return { accessToken: res.data.accessToken, user: res.data.user};
// }

// export const meRequest = async () => {
//     const res = await api.get("/auth/me");
//     return res.data.user;
// }

// export const logoutRequest = async () => {
//     await api.post("/auth/logout");
// }

import api from "./axios";

// ⚠️ ASSUMPTIONS: confirm response shapes with the backend dev.
// If they differ, this is the ONLY file that needs to change.

export async function loginRequest(email, password) {
  const res = await api.post("/auth/login", { email, password });
  return { accessToken: res.data.accessToken, user: res.data.user };
}

export async function registerRequest(form) {
  const res = await api.post("/auth/register", form);
  return { accessToken: res.data.accessToken, user: res.data.user };
}

export async function meRequest() {
  const res = await api.get("/auth/me");
  return res.data.user;
}

export async function logoutRequest() {
  await api.post("/auth/logout");
}