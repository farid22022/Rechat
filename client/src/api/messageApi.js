import api from "./axios";

export const messageApi = {
  list: (conversationId, before) =>
    api.get(`/messages/${conversationId}${before ? `?before=${before}` : ""}`).then((res) => res.data),
  create: ({ conversationId, text, files = [], type = "text", replyTo }) => {
    const form = new FormData();
    form.append("conversationId", conversationId);
    form.append("text", text || "");
    form.append("type", type);
    if (replyTo) form.append("replyTo", replyTo);
    files.forEach((file) => form.append("files", file));
    return api.post("/messages", form).then((res) => res.data);
  },
  update: (id, text) => api.patch(`/messages/${id}`, { text }).then((res) => res.data),
  remove: (id, everyone = false) => api.delete(`/messages/${id}?everyone=${everyone}`).then((res) => res.data),
  react: (id, emoji) => api.post(`/messages/${id}/reactions`, { emoji }).then((res) => res.data)
};
