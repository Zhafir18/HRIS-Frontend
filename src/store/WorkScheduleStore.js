import { create } from "zustand";
import api from "../api/axios";
import { errorMessage } from "./TaskStore";

// Only the newest request may fill the store; a slow older one is dropped.
let latest = 0;

const useWorkScheduleStore = create((set) => ({
  current: null, // null until loaded
  upcoming: null,
  history: [],
  loading: false,
  error: "",

  fetchSchedule: async () => {
    const request = ++latest;
    set({ loading: true, error: "" });
    try {
      const res = await api.get("/work-schedule");
      if (request !== latest) return;
      const { current, upcoming, history } = res.data.data;
      set({ current, upcoming, history: history || [] });
    } catch (err) {
      if (request === latest) set({ current: null, upcoming: null, history: [], error: errorMessage(err) });
    } finally {
      if (request === latest) set({ loading: false });
    }
  },

  saveSchedule: async (data) => {
    await api.put("/work-schedule", data);
  },

  deleteSchedule: async (id) => {
    await api.delete(`/work-schedule/${id}`);
  },
}));

export default useWorkScheduleStore;
