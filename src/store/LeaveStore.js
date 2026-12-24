import { create } from "zustand";
import api from "../api/axios";

const useLeaveStore = create((set, get) => ({
  balance: null,
  teamBalances: [],
  holidays: [],
  hasHolidays: false,
  loading: false,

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

  fetchTeamBalances: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/leave-requests/team/balances");
      set({ teamBalances: res.data.data || [] });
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

  // Refused with a 409 when someone else decided since the leave was loaded.
  updateLeaveStatus: async (leave, status, admin_notes = "") => {
    const res = await api.put(`/leave-requests/${leave.id}/status`, {
      status,
      admin_notes,
      expected_status: leave.status,
    });
    return res.data;
  },
}));

export default useLeaveStore;
