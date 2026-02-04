import axios from "axios";

// 🌍 Base URL (change if backend runs elsewhere)
const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:5000";

// 🚀 Create axios instance
const api = axios.create({ baseURL: API_BASE });

// 🛡️ Add JWT to headers for every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 🔁 Auto-refresh expired access tokens
api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    if (err.response && err.response.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem("refreshToken");
      if (!refreshToken) return Promise.reject(err);

      try {
        const res = await axios.post(`${API_BASE}/auth/token`, { refreshToken });
        localStorage.setItem("accessToken", res.data.accessToken);
        api.defaults.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return api(original); // retry original request
      } catch (e) {
        console.error("Token refresh failed:", e);
        localStorage.clear();
        window.location = "/login";
      }
    }
    return Promise.reject(err);
  }
);

export default api;

//
// 🔐 AUTH APIs
//
export const login = (data) => api.post("/auth/login", data).then((r) => r.data);
export const register = (data) => api.post("/auth/register", data).then((r) => r.data);
export const refreshAccessToken = (refreshToken) =>
  api.post("/auth/token", { refreshToken }).then((r) => r.data);

//
// 👥 USER APIs
//
export const getAllUsers = () => api.get("/users").then((r) => r.data);
export const getUserById = (id) => api.get(`/users/${id}`).then((r) => r.data);

//
// 📁 PROJECT APIs
//
export const getProjects = () => api.get("/projects").then((r) => r.data);
export const createProject = (data) => api.post("/projects", data).then((r) => r.data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data).then((r) => r.data);
export const deleteProject = (id) => api.delete(`/projects/${id}`).then((r) => r.data);

//
// 🧑‍💻 TRANSFER APIs
//
export const createTransfer = (data) => api.post("/transfers", data).then((r) => r.data);
export const getTransfers = () => api.get("/transfers").then((r) => r.data);
export const updateTransferStatus = (id, status) =>
  api.put(`/transfers/${id}`, { status }).then((r) => r.data);

//
// ⭐ REVIEW APIs
//
export const createReview = (data) => api.post("/reviews", data).then((r) => r.data);
export const getReviews = () => api.get("/reviews").then((r) => r.data);

//
// 🔍 SEARCH API (optional, if backend supports /search)
//
export async function searchAll(query) {
  return api.get(`/search?q=${encodeURIComponent(query)}`).then((r) => r.data);
}
