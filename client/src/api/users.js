import api from "./axios";

// src/api/users.js: replace the whole file with this

export async function getUser(id) {
  const res = await api.get(`/users/${id}`);
  return res.data.user ?? res.data;
}

export async function getUserReviews(id) {
  const res = await api.get(`/users/${id}/reviews`);
  return res.data.reviews ?? [];
}

export async function updateProfile(payload) {
  const res = await api.patch("/auth/profile", payload);
  return res.data.user ?? res.data;
}