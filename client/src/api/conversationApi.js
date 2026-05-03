import api from "./axios";

export const conversationApi = {
  list: () => api.get("/conversations").then((res) => res.data),
  private: (userId) => api.post("/conversations/private", { userId }).then((res) => res.data),
  group: ({ name, memberIds, photo }) => {
    const form = new FormData();
    form.append("name", name);
    memberIds.forEach((id) => form.append("memberIds[]", id));
    if (photo) form.append("photo", photo);
    return api.post("/conversations/group", form).then((res) => res.data);
  },
  get: (id) => api.get(`/conversations/${id}`).then((res) => res.data),
  update: (id, payload) => api.patch(`/conversations/${id}`, payload).then((res) => res.data),
  remove: (id) => api.delete(`/conversations/${id}`).then((res) => res.data)
};
