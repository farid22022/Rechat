import { create } from "zustand";
import { notificationApi } from "../api/notificationApi";

export const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  fetchNotifications: async () => {
    set({ loading: true });
    try {
      const data = await notificationApi.list();
      set({ notifications: data.notifications, unreadCount: data.unreadCount, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  receiveNotification: (notification) =>
    set((state) => {
      if (state.notifications.some((item) => item._id === notification._id)) return state;
      return {
        notifications: [notification, ...state.notifications].slice(0, 50),
        unreadCount: state.unreadCount + (notification.readAt ? 0 : 1)
      };
    }),
  markRead: async (id) => {
    const notification = await notificationApi.read(id);
    set((state) => ({
      notifications: state.notifications.map((item) => (item._id === id ? notification : item)),
      unreadCount: Math.max(0, state.unreadCount - 1)
    }));
    return notification;
  },
  markAllRead: async () => {
    await notificationApi.readAll();
    set((state) => ({
      notifications: state.notifications.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })),
      unreadCount: 0
    }));
  },
  clearNotification: async (id) => {
    await notificationApi.remove(id);
    set((state) => {
      const removed = state.notifications.find((item) => item._id === id);
      return {
        notifications: state.notifications.filter((item) => item._id !== id),
        unreadCount: removed && !removed.readAt ? Math.max(0, state.unreadCount - 1) : state.unreadCount
      };
    });
  }
}));
