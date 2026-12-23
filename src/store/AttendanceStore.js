import { create } from "zustand";
import api from "../api/axios";
import { wibDate } from "../components/attendance/workHours";

// GET /attendance is paginated (default limit = 10). The dashboard calendar
// needs the whole current month, so fetch with an explicit limit and an
// explicit date range; the ResponseInterceptor splits the payload into
// `data` (array) and `meta` (total/totalPages).
const HISTORY_LIMIT = 100;

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

// First and last moment of the current month in WIB.
const monthRange = () => {
  const [year, month] = wibDate().split("-").map(Number);
  const start = Date.UTC(year, month - 1, 1) - WIB_OFFSET_MS;
  const end = Date.UTC(year, month, 1) - WIB_OFFSET_MS - 1;
  return { startDate: new Date(start).toISOString(), endDate: new Date(end).toISOString() };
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
