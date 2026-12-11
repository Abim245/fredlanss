import api from "./axios";



export async function createReview(jobId, { rating, comment }) {
  const res = await api.post(`/jobs/${jobId}/reviews`, { rating, comment });
  return res.data;
}