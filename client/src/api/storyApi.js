import api from "./axios";

export const storyApi = {
  list: () => api.get("/stories").then((res) => res.data),
  create: ({ text, media, background }) => {
    const form = new FormData();
    form.append("text", text || "");
    form.append("background", background || "");
    if (media) form.append("media", media);
    return api.post("/stories", form).then((res) => res.data);
  },
  view: (id) => api.post(`/stories/${id}/view`).then((res) => res.data),
  remove: (id) => api.delete(`/stories/${id}`).then((res) => res.data)
};
