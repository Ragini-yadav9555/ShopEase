import axios from "axios";

/**
 * Base Axios instance.
 *
 * Development : Vite proxy forwards /api → http://localhost:5000
 * Production  : VITE_API_URL must be set to the deployed backend URL
 *               e.g. https://shopease-api.onrender.com
 *               The baseURL becomes "https://shopease-api.onrender.com/api"
 */
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

/** Attach JWT from localStorage on every request */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/** On 401 clear stale token */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

export default api;
