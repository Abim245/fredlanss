import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, 
});


api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ---- Silent token refresh ----

let refreshPromise = null; 

function refreshAccessToken() {
  if (!refreshPromise) {
    

    refreshPromise = axios
      .post(`${import.meta.env.VITE_API_URL}/auth/refresh`, null, {
        withCredentials: true,
      })
      .then((res) => {
        const token = res.data.accessToken;
        localStorage.setItem("accessToken", token);
        return token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

const NO_REFRESH = ["/auth/login", "/auth/register", "/auth/refresh"];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const skip = NO_REFRESH.some((path) => original?.url?.includes(path));

    if (status !== 401 || !original || original._retry || skip) {
      return Promise.reject(error);
    }

    original._retry = true; 
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return api(original); 
    } catch {
      
      localStorage.removeItem("accessToken");
      window.dispatchEvent(new Event("auth:expired"));
      return Promise.reject(error);
    }
  }
);

export default api;