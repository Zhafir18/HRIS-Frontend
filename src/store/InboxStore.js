import { create } from "zustand";
import api from "../api/axios";

// Only the latest answer counts: a decision can overtake an earlier request.
let latestRequest = 0;

/** How many requests wait for a decision. Only Admins may ask. */
const useInboxStore = create((set) => ({
  counts: null, // { mine, heads }

  refreshCounts: async () => {
    const request = ++latestRequest;
    try {
      const res = await api.get("/request-inbox/count");
      if (request === latestRequest) set({ counts: res.data.data });
    } catch {
      // The old number stays until the next page or notification.
    }
  },

  clearCounts: () => {
    latestRequest++;
    set({ counts: null });
  },
}));

export default useInboxStore;
