import api from "./axios";

export const notificationApi = {
  list: () => api.get("/notifications").then((res) => res.data),
  read: (id) => api.patch(`/notifications/${id}/read`).then((res) => res.data),
  readAll: () => api.patch("/notifications/read-all").then((res) => res.data),
  remove: (id) => api.delete(`/notifications/${id}`).then((res) => res.data)
};
