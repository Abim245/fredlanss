import api from "./axios";


export async function submitWork(jobId, { note, files }) {
  

  const formData = new FormData();
  formData.append("note", note);
  files.forEach((file) => formData.append("files", file)); 

 
  const res = await api.post(`/jobs/${jobId}/submit`, formData);
  return res.data;
}

export async function approveWork(jobId) {
  const res = await api.post(`/jobs/${jobId}/approve`);
  return res.data;
}

export async function requestRevision(jobId, feedback) {
  const res = await api.post(`/jobs/${jobId}/request-revision`, { feedback });
  return res.data;
}