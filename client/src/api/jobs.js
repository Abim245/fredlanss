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