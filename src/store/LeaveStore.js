import { create } from "zustand";
import api from "../api/axios";

const EMPTY_PAGE = { items: [], total: 0, totalPages: 1 };

const toPage = (res) => ({
  items: res.data.data || [],
  total: res.data.meta?.total || 0,
  totalPages: res.data.meta?.totalPages || 1,
});

// Only the newest request may fill a list; a slow older one is dropped.
const latest = { review: 0, allowances: 0 };

const useLeaveStore = create((set, get) => ({
  myLeaves: EMPTY_PAGE,
  reviewLeaves: EMPTY_PAGE,
  allowances: EMPTY_PAGE,
  balance: null,
  teamBalances: [],
  holidays: [],
  hasHolidays: false,
  loading: false,

  fetchMyLeaves: async (page = 1, limit = 10) => {
    set({ loading: true });
    try {
      const res = await api.get("/leave-requests/my", { params: { page, limit } });
      set({ myLeaves: toPage(res) });
    } finally {
      set({ loading: false });
    }
  },

  applyLeave: async (data) => {
    const res = await api.post("/leave-requests", data);
    return res.data;
  },

  deleteLeave: async (id) => {
    await api.delete(`/leave-requests/${id}`);
  },

  fetchBalance: async () => {
    const res = await api.get("/leave-requests/balance");
    set({ balance: res.data.data });
  },

  // scope: "admin" (everyone) or "team" (the department of the signed-in head)
  fetchReviewLeaves: async (scope, page = 1, limit = 10, status = null) => {
    const request = ++latest.review;
    set({ loading: true });
    try {
      const res = await api.get(`/leave-requests/${scope}`, { params: { page, limit, status } });
      if (request === latest.review) set({ reviewLeaves: toPage(res) });
    } finally {
      set({ loading: false });
    }
  },

  clearReviewLeaves: () => {
    latest.review += 1;
    set({ reviewLeaves: EMPTY_PAGE });
  },

  fetchTeamBalances: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/leave-requests/team/balances");
      set({ teamBalances: res.data.data || [] });
    } finally {
      set({ loading: false });
    }
  },

  fetchAllowances: async (params) => {
    const request = ++latest.allowances;
    set({ loading: true });
    try {
      const res = await api.get("/leave-allowances", { params });
      if (request === latest.allowances) set({ allowances: toPage(res) });
    } finally {
      set({ loading: false });
    }
  },

  updateAllowance: async (userId, data) => {
    await api.put(`/leave-allowances/${userId}`, data);
  },

  fetchHolidays: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/holidays");
      set({ holidays: res.data.data || [], hasHolidays: true });
    } finally {
      set({ loading: false });
    }
  },

  // For the date pickers: once per session, and they work without it.
  loadHolidays: async () => {
    if (get().hasHolidays) return;
    try {
      const res = await api.get("/holidays");
      set({ holidays: res.data.data || [], hasHolidays: true });
    } catch {
      // The next picker that opens tries again.
    }
  },

  saveHoliday: async (id, data) => {
    await (id ? api.put(`/holidays/${id}`, data) : api.post("/holidays", data));
  },

  deleteHoliday: async (id) => {
    await api.delete(`/holidays/${id}`);
  },

  updateLeaveStatus: async (id, status, admin_notes = "") => {
    const res = await api.put(`/leave-requests/${id}/status`, { status, admin_notes });
    return res.data;
  },
}));

export default useLeaveStore;
