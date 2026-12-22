import { create } from "zustand";
import api from "../api/axios";
import { API_ORIGIN, IS_RELATIVE_API } from "../api/config";
import { io } from "socket.io-client";

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  socket: null,

  initializeSocket: () => {
    console.log("[WS] initializeSocket called...");
    if (get().socket) return;

    // Socket connects to the backend origin (VITE_API_URL without /api).
    // For a relative VITE_API_URL let Socket.IO use the page origin.
    // Force backend port 5000 if the legacy default accidentally points to 5001.
    // Socket ke origin backend. Setup lama: alamat :5001 (nginx frontend) dialihkan ke :5000 (backend).
    const socketUrl = IS_RELATIVE_API ? undefined : API_ORIGIN.replace(/:5001$/, ":5000");
    if (IS_RELATIVE_API) {
      socketUrl = undefined;
    } else {
      socketUrl = IS_API_URL_FALLBACK
        ? API_ORIGIN.replace(/:5001/, ":5000")
        : API_ORIGIN;
    }

    // Get token from localStorage
    const token = localStorage.getItem("access_token");

    const socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("[WS] Connected to server successfully!");
    });

    socket.on("connect_error", (err) => {
      console.log("[WS] Connection Error:", err.message);
    });

    socket.on("notification", (newNotification) => {
      console.log("[WS] New notification received:", newNotification);
      
      // Update state
      set((state) => ({
        notifications: [newNotification, ...state.notifications],
        unreadCount: state.unreadCount + 1,
      }));

      // Add a visual toast for debugging
      import("sweetalert2").then((Swal) => {
        Swal.default.fire({
          title: newNotification.title,
          text: newNotification.message,
          icon: "info",
          toast: true,
          position: "top-end",
          timer: 3000,
          showConfirmButton: false,
        });
      });
    });

    set({ socket });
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
    } catch (error) {
      console.log("Error fetching notifications:", error);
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
      
    } catch (error) {
      console.log("Error marking notification as read:", error);
    }
  },

  markAllAsRead: async () => {
    try {
      await api.patch('/notification/read-all');
      
      const updatedNotifications = get().notifications.map(notification => 
        ({ ...notification, is_read: true })
      );
      
      set({ notifications: updatedNotifications, unreadCount: 0 });
    } catch (error) {
      console.log("Error marking all notifications as read:", error);
    }
  }
}));

export default useNotificationStore;
