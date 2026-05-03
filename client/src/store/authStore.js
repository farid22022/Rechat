import { create } from "zustand";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile as updateFirebaseProfile
} from "firebase/auth";
import { authApi } from "../api/authApi";
import { userApi } from "../api/userApi";
import { firebaseAuth, googleProvider } from "../config/firebase";
import { removeRegisteredPushToken, requestAndRegisterPushToken } from "../services/pushNotifications";
import { connectSocket, disconnectSocket } from "../socket/socket";
import { applyClientTheme } from "../utils/theme";

const readableAuthError = (error) => {
  const code = error.code || "";
  if (code.includes("email-already-in-use")) return "That email is already registered.";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found")) {
    return "Invalid email or password";
  }
  if (code.includes("popup-closed-by-user")) return "Google sign-in was closed before it finished.";
  if (code.includes("weak-password")) return "Password should be at least 6 characters.";
  return error.message || "Authentication failed";
};

const finishFirebaseSession = async (firebaseUser, profile = {}) => {
  const idToken = await firebaseUser.getIdToken();
  return authApi.firebase({
    idToken,
    name: profile.name || firebaseUser.displayName,
    username: profile.username
  });
};

const registerPushIfAllowed = (user) => {
  if (user?.settings?.notifications === false) return;
  if ("Notification" in window && Notification.permission === "granted") {
    requestAndRegisterPushToken().catch(() => {});
  }
};

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem("pulse_token"),
  loading: true,
  error: "",
  hydrated: false,
  login: async (payload) => {
    set({ loading: true, error: "" });
    try {
      const credential = await signInWithEmailAndPassword(firebaseAuth, payload.email, payload.password);
      const data = await finishFirebaseSession(credential.user);
      localStorage.setItem("pulse_token", data.token);
      connectSocket(data.token);
      applyClientTheme(data.user?.settings);
      registerPushIfAllowed(data.user);
      set({ user: data.user, token: data.token, loading: false, hydrated: true });
      return data.user;
    } catch (error) {
      set({ error: readableAuthError(error), loading: false, hydrated: true });
      throw error;
    }
  },
  register: async (payload) => {
    set({ loading: true, error: "" });
    try {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, payload.email, payload.password);
      await updateFirebaseProfile(credential.user, { displayName: payload.name });
      const data = await finishFirebaseSession(credential.user, payload);
      localStorage.setItem("pulse_token", data.token);
      connectSocket(data.token);
      applyClientTheme(data.user?.settings);
      registerPushIfAllowed(data.user);
      set({ user: data.user, token: data.token, loading: false, hydrated: true });
      return data.user;
    } catch (error) {
      set({ error: readableAuthError(error), loading: false, hydrated: true });
      throw error;
    }
  },
  loginWithGoogle: async () => {
    set({ loading: true, error: "" });
    try {
      const credential = await signInWithPopup(firebaseAuth, googleProvider);
      const data = await finishFirebaseSession(credential.user);
      localStorage.setItem("pulse_token", data.token);
      connectSocket(data.token);
      applyClientTheme(data.user?.settings);
      registerPushIfAllowed(data.user);
      set({ user: data.user, token: data.token, loading: false, hydrated: true });
      return data.user;
    } catch (error) {
      set({ error: readableAuthError(error), loading: false, hydrated: true });
      throw error;
    }
  },
  hydrate: async () => {
    const token = get().token;
    if (!token) return set({ loading: false, hydrated: true });
    try {
      const user = await authApi.me();
      connectSocket(token);
      applyClientTheme(user?.settings);
      registerPushIfAllowed(user);
      set({ user, loading: false, hydrated: true });
    } catch {
      localStorage.removeItem("pulse_token");
      disconnectSocket();
      set({ user: null, token: null, loading: false, hydrated: true });
    }
  },
  updateProfile: async (payload) => {
    const user = await userApi.updateProfile(payload);
    applyClientTheme(user?.settings);
    set({ user });
    return user;
  },
  updateAvatar: async (file) => {
    const user = await userApi.updateAvatar(file);
    set({ user });
    return user;
  },
  logout: async () => {
    await removeRegisteredPushToken();
    localStorage.removeItem("pulse_token");
    await signOut(firebaseAuth).catch(() => {});
    disconnectSocket();
    applyClientTheme();
    set({ user: null, token: null });
  }
}));
