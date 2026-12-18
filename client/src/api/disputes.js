import api from "./axios";


export async function raiseDispute(jobId, { reason, files }) {
 
  const formData = new FormData();
  formData.append("reason", reason);
  files.forEach((file) => formData.append("evidence", file)); 

  const res = await api.post(`/jobs/${jobId}/dispute`, formData);
  return res.data;
}

export async function getDisputes() {
  const res = await api.get("/disputes");
  return res.data.disputes ?? res.data;
}
export async function resolveDispute(id, arg) {
  const body = typeof arg === "string" ? { resolution: arg } : arg;
  // body: { resolution, clientPercent?, adminNote? }
  const res = await api.patch(`/disputes/${id}/resolve`, body);
  return res.data;
}