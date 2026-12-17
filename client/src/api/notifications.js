import api from "./axios";


export async function getNotifications() {
  const res = await api.get("/notifications");
  return res.data.notifications ?? res.data;
}

export async function markRead(id) {
  await api.patch(`/notifications/${id}/read`);
}