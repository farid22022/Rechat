import api from "./axios";

export const authApi = {
  register: (payload) => api.post("/auth/register", payload).then((res) => res.data),
  login: (payload) => api.post("/auth/login", payload).then((res) => res.data),
  firebase: (payload) => api.post("/auth/firebase", payload).then((res) => res.data),
  me: () => api.get("/auth/me").then((res) => res.data)
};
