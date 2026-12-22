import { create } from "zustand";
import api from "../api/axios";

// GET /attendance is paginated (default limit = 10). The dashboard calendar
// needs the whole current month, so fetch with an explicit limit and an
// explicit date range; the ResponseInterceptor splits the payload into
// `data` (array) and `meta` (total/totalPages).
const HISTORY_LIMIT = 100;

const monthRange = (date = new Date()) => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
    23,
    59,
    59,
    999,
  );
  return { startDate: start.toISOString(), endDate: end.toISOString() };
};

const fetchHistoryRecords = async () => {
  const { startDate, endDate } = monthRange();
  const res = await api.get(
    `/attendance?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&limit=${HISTORY_LIMIT}`,
  );
  return res.data.data || res.data || [];
};

const useAttendanceStore = create((set) => ({
  attendance: null,
  history: [],

  loading: false,

  fetchDashboard: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/attendance");
      const data = res.data.data || res.data;
      set({ attendance: data[0] });
      // Records for the current month, so the calendar is not limited to the
      // first page of the paginated response.
      set({ history: await fetchHistoryRecords() });
    } finally {
      set({ loading: false });
    }
  },

  fetchHistory: async () => {
    set({ loading: true });
    try {
      set({ history: await fetchHistoryRecords() });
    } finally {
      set({ loading: false });
    }
  },

  checkIn: async (payload) => {
    set({ loading: true });
    try {
      await api.post("/attendance/check-in", payload);
      const res = await api.get("/attendance");
      const data = res.data.data || res.data;
      set({ attendance: data[0] });
      set({ history: await fetchHistoryRecords() });
    } finally {
      set({ loading: false });
    }
  },

  checkOut: async (payload) => {
    set({ loading: true });
    try {
      await api.post("/attendance/check-out", payload);
      const res = await api.get("/attendance");
      const data = res.data.data || res.data;
      set({ attendance: data[0] });
      set({ history: await fetchHistoryRecords() });
    } finally {
      set({ loading: false });
    }
  },
}));

export default useAttendanceStore;
