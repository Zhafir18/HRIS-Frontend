import { create } from "zustand";
import api from "../api/axios";
import { API_ORIGIN, IS_RELATIVE_API } from "../api/config";
import { io } from "socket.io-client";

const MAX_TOASTS = 3;
let lastToastId = 0;

const addToast = (toast) => (state) => ({
  toasts: [{ id: ++lastToastId, ...toast }, ...state.toasts].slice(0, MAX_TOASTS),
});

const useNotificationStore = create((set, get) => ({
  notifications: [],
  toasts: [], // newest first
  unreadCount: 0,
  loading: false,
  socket: null,

  initializeSocket: () => {
    if (get().socket) return;

    // Socket connects to the backend origin (VITE_API_URL without /api).
    // For a relative VITE_API_URL let Socket.IO use the page origin.
    // Force backend port 5000 if the legacy default accidentally points to 5001.
    // Socket ke origin backend. Setup lama: alamat :5001 (nginx frontend) dialihkan ke :5000 (backend).
    const socketUrl = IS_RELATIVE_API ? undefined : API_ORIGIN.replace(/:5001$/, ":5000");
    
    // Get token from localStorage
    const token = localStorage.getItem("access_token");

    const socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("notification", (notification) => {
      set((state) => ({
        notifications: [notification, ...state.notifications],
        unreadCount: state.unreadCount + 1,
        ...addToast({ title: notification.title, message: notification.message })(state),
      }));
    });

    set({ socket });
  },

  dismissToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
  },

  disconnectSocket: () => {
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },

  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const res = await api.get("/notification");
      const payload = res.data?.data?.data || res.data?.data || {};
      const notifications = payload.notifications || [];
      const unreadCount = payload.unreadCount || 0;
      set({ notifications, unreadCount, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  markAsRead: async (id) => {
    try {
      await api.patch(`/notification/${id}/read`);
      
      // Update local state instead of refetching to be snappier
      const currentNotifications = get().notifications;
      const updatedNotifications = currentNotifications.map(notification => 
        notification.id === id ? { ...notification, is_read: true } : notification
      );
      
      const unreadCount = updatedNotifications.filter(n => !n.is_read).length;
      set({ notifications: updatedNotifications, unreadCount });
      
    } catch {
      // Stays unread; the user can press it again.
    }
  },

  markAllAsRead: async () => {
    try {
      await api.patch('/notification/read-all');
      
      const updatedNotifications = get().notifications.map(notification => 
        ({ ...notification, is_read: true })
      );
      
      set({ notifications: updatedNotifications, unreadCount: 0 });
    } catch {
      // Stays unread; the user can press it again.
    }
  }
}));

/** Tells that something the user did has worked. */
export const notify = (title, message) =>
  useNotificationStore.setState(addToast({ title, message, isSuccess: true }));

export default useNotificationStore;
