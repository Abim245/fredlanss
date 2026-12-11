import api from "./axios"

export async function getJobs(params = {}){
    const res = await api.get("/jobs", { params });
    return res.data.jobs ?? res.data;
}

export async function createJob(payload) {
    const res = await api.post("/jobs", payload);
    return res.data.job ?? res.data;
    
}