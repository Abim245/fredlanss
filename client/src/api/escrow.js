import api from "./axios";


export async function fundEscrow(jobId) {
  const res = await api.post(`/escrow/${jobId}/fund`);
  const d = res.data;
  // Paystack calls it authorization_url; 
  const authorizationUrl =
    d.authorizationUrl ?? d.authorization_url ?? d.data?.authorization_url;
  return { authorizationUrl };
}

export async function getEscrow(jobId) {
  const res = await api.get(`/escrow/${jobId}`);
  return res.data.escrow ?? res.data;
}

export async function verifyPayment(reference) {
  const res = await api.get(`/escrow/verify/${encodeURIComponent(reference)}`);
  return res.data.result;
}