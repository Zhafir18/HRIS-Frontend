import axios from "axios";
import { API_URL } from "./config";

// Pages that work without a session. A 401 there is normal, not a reason to
// leave: reset-password links are opened from an email while signed out.
const PUBLIC_PATH = /^\/(?:(?:register|forgot-password|reset-password)(?:\/|$)|$)/;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = token.startsWith("Bearer ")
      ? token
      : `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token kedaluwarsa/tidak valid: buang agar tidak terus dikirim.
      localStorage.removeItem("access_token");
      if (!PUBLIC_PATH.test(window.location.pathname)) {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
