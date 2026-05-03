import api from "./axios";

export const userApi = {
  search: (query) => api.get(`/users/search?query=${encodeURIComponent(query)}`).then((res) => res.data),
  get: (id) => api.get(`/users/${id}`).then((res) => res.data),
  updateProfile: (payload) => api.patch("/users/profile", payload).then((res) => res.data),
  updateAvatar: (file) => {
    const form = new FormData();
    form.append("avatar", file);
    return api.patch("/users/avatar", form).then((res) => res.data);
  },
  registerPushToken: (token) => api.post("/users/push-token", { token, platform: "web" }).then((res) => res.data),
  removePushToken: (token) => api.delete("/users/push-token", { data: { token } }).then((res) => res.data)
};
