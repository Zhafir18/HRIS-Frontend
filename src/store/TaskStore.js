import { create } from "zustand";
import api from "../api/axios";

export const STATUSES = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "done", label: "Done" },
];

export const errorMessage = (err) => {
  const message = err.response?.data?.message;
  return Array.isArray(message) ? message.join(", ") : message || "Something went wrong";
};

// Due dates are plain YYYY-MM-DD; the time keeps them on the same local day.
export const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const isOverdue = ({ due_date, status }) =>
  Boolean(due_date) && status !== "done" && due_date < new Date().toLocaleDateString("en-CA");

const emptyBoard = { department: null, isHead: false, members: [], tasks: [] };

// Only the latest board request may write its result.
let latestRequest = 0;

const useTaskStore = create((set, get) => ({
  board: emptyBoard,
  loading: false,
  error: null,
  params: null,

  fetchBoard: async (params = {}) => {
    const request = ++latestRequest;
    // Never keep another department's board (and its actions) on screen while loading.
    const switched = get().params?.departmentId !== params.departmentId;
    set({ params, loading: true, error: null, ...(switched && { board: emptyBoard }) });
    try {
      const res = await api.get("/tasks", { params });
      if (request === latestRequest) set({ board: res.data.data });
    } catch (err) {
      if (request !== latestRequest) return;
      set({ board: emptyBoard, error: errorMessage(err) });
      throw err;
    } finally {
      if (request === latestRequest) set({ loading: false });
    }
  },

  // Reloads with the current filters, not the ones a caller saw earlier.
  refreshBoard: async () => {
    const { params, fetchBoard } = get();
    if (params) await fetchBoard(params);
  },

  clearBoard: () => {
    latestRequest++;
    set({ board: emptyBoard, loading: false, error: null, params: null });
  },

  moveTask: async (id, status) => {
    const previous = get().board.tasks.find((t) => t.id === id)?.status;
    const sentAt = latestRequest;
    const apply = (value) =>
      set((state) => ({
        board: {
          ...state.board,
          tasks: state.board.tasks.map((t) => (t.id === id ? { ...t, status: value } : t)),
        },
      }));
    apply(status);
    try {
      await api.patch(`/tasks/${id}/status`, { status });
    } catch (err) {
      // A board requested since the move already shows the server's state.
      if (sentAt === latestRequest) apply(previous);
      if (err.response?.status === 409) await get().refreshBoard().catch(() => {});
      throw err;
    }
    apply(status);
    // A board request still in flight may predate the move, so replace it.
    // The move is saved, so a failed reload only shows as a board error.
    if (get().loading) await get().refreshBoard().catch(() => {});
  },

  saveTask: async (id, data) => {
    if (id) await api.put(`/tasks/${id}`, data);
    else await api.post("/tasks", data);
  },

  deleteTask: async (id) => {
    await api.delete(`/tasks/${id}`);
  },

  fetchTask: async (id) => (await api.get(`/tasks/${id}`)).data.data,

  addComment: async (id, body) => {
    await api.post(`/tasks/${id}/comments`, { body });
  },

  fetchAttachment: async (id, attachmentId, signal) =>
    (await api.get(`/tasks/${id}/attachments/${attachmentId}`, { signal })).data.data,

  uploadAttachment: async (id, file_name, data) => {
    await api.post(`/tasks/${id}/attachments`, { file_name, data });
  },

  deleteAttachment: async (id, attachmentId) => {
    await api.delete(`/tasks/${id}/attachments/${attachmentId}`);
  },
}));

export default useTaskStore;
