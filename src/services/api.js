import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "/api";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT or API key to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const apiKey = localStorage.getItem("apiKey");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (apiKey) {
    config.headers.Authorization = `Bearer ${apiKey}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("apiKey");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const auth = {
  signup: (data) => api.post("/v1/auth/signup", data),
  login: (data) => api.post("/v1/auth/login", data),
  me: () => api.get("/v1/auth/me"), // placeholder, not implemented in backend yet
};

export const apiKeys = {
  create: (name) => api.post("/v1/auth/apikeys", null, { params: { name } }),
  list: () => api.get("/v1/auth/apikeys"),
  revoke: (id) => api.delete(`/v1/auth/apikeys/${id}`),
};

export const classify = {
  single: (data) => api.post("/v1/classify", data),
  batch: (data) => api.post("/v1/classify/batch", data),
  bulk: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return api.post("/v1/classify/bulk", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  job: (id) => api.get(`/v1/jobs/${id}`),
};

export const usage = {
  get: () => api.get("/v1/usage"),
};

export const billing = {
  plans: () => api.get("/v1/billing/plans"),
  subscribe: (data) => api.post("/v1/billing/subscribe", data),
  invoices: () => api.get("/v1/billing/invoices"),
  webhook: (provider, payload) =>
    api.post(`/v1/billing/webhooks/${provider}`, payload),
};

export const health = {
  get: () => api.get("/health"),
};

export default api;
