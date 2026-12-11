import api from "./axios";



export async function getUser(id) {
  const res = await api.get(`/users/${id}`);
  return res.data.user ?? res.data;
}

export async function updateProfile(payload) {
  const res = await api.patch("/users/profile", payload);
  return res.data.user ?? res.data;
}