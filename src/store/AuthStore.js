import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set) => ({
  user: null,

  setUser: (user) => set({ user }),

  login: async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    const data = res.data?.data || res.data;
    if (data.access_token) {
      localStorage.setItem("access_token", data.access_token);
    }
    return data;
  },

  register: async (username, email, password) => {
    const res = await api.post("/auth/register", { username, email, password });
    return res.data;
  },

  logout: async () => {
    // The login page clears the remaining session data once it is on screen.
    await api.post("/auth/logout");
    localStorage.removeItem("access_token");
  },

  forgotPassword: async (email) => {
    const res = await api.post("/auth/forgot-password", { email });
    return res.data;
  },

  resetPassword: async (token, password) => {
    const res = await api.post("/auth/reset-password", { token, password });
    return res.data;
  },
}));

export default useAuthStore;
