import { create } from "zustand";
import api from "../api/axios";

// Only actions: the slips stay in the page that shows them, so nothing about
// someone's pay is left in memory after signing out.
const useSalaryStore = create(() => ({
  updateSalaryStatus: async (id, status) => {
    await api.patch(`/salary/${id}/status`, { status });
  },

  deleteSalary: async (id) => {
    await api.delete(`/salary/${id}`);
  },
}));

export default useSalaryStore;
