import api from "./axios"

export async function getJobs(params = {}){
    const res = await api.get("/jobs", { params });
    return res.data.jobs ?? res.data;
}

export async function createJob(payload) {
    const res = await api.post("/jobs", payload);
    return res.data.job ?? res.data;
    
}

export async function getJob(id) {
  const res = await api.get(`/jobs/${id}`);
  return res.data.job ?? res.data;
}

export async function getBids(jobId) {
  const res = await api.get(`/jobs/${jobId}/bids`);
  return res.data.bids ?? res.data;
}

export async function placeBid(jobId, payload) {
  const res = await api.post(`/jobs/${jobId}/bids`, payload);
  return res.data.bid ?? res.data;
}

export async function cancelJob(jobId) {
  const res = await api.post(`/jobs/${jobId}/cancel`);
  return res.data.job ?? res.data;
}
export async function getSubmission(jobId) {
  const res = await api.get(`/jobs/${jobId}/submission`);
  return res.data.submission ?? null;
}
export async function getMessages(jobId) {
  const res = await api.get(`/jobs/${jobId}/messages`);
  return res.data.messages ?? [];
}
export async function sendMessage(jobId, text) {
  const res = await api.post(`/jobs/${jobId}/messages`, { text });
  return res.data.message ?? res.data;
}
// ADD to src/api/jobs.js (and replace any selectFreelancer you added before)
export async function selectFreelancer(jobId) {
  const res = await api.post(`/jobs/${jobId}/select`);
  return res.data.job;
}

export async function getMyBid(jobId) {
  const res = await api.get(`/jobs/${jobId}/my-bid`);
  return res.data.bid ?? null;
}

export async function getMyBids() {
  const res = await api.get("/bids/mine");
  return res.data.bids ?? [];
}

// ADD these to the bottom of src/api/jobs.js (it already imports `api`).
// If you already added any of them earlier, don't add a second copy.


export async function getJobDispute(jobId) {
  const res = await api.get(`/jobs/${jobId}/dispute`);
  return res.data.dispute ?? null;
}

export async function getJobReviews(jobId) {
  const res = await api.get(`/jobs/${jobId}/reviews`);
  return res.data.reviews ?? [];
}