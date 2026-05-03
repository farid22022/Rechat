import { getToken, onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "../config/firebase";
import { userApi } from "../api/userApi";

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export const requestAndRegisterPushToken = async () => {
  if (!vapidKey || !("Notification" in window) || !("serviceWorker" in navigator)) return null;

  const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (permission !== "granted") return null;

  const messaging = await getFirebaseMessaging();
  if (!messaging) return null;

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
  if (token) {
    localStorage.setItem("pulse_fcm_token", token);
    await userApi.registerPushToken(token);
  }
  return token;
};

export const removeRegisteredPushToken = async () => {
  const token = localStorage.getItem("pulse_fcm_token");
  if (!token) return;
  await userApi.removePushToken(token).catch(() => {});
  localStorage.removeItem("pulse_fcm_token");
};

export const registerForegroundPushHandler = async (currentUserId) => {
  const messaging = await getFirebaseMessaging();
  if (!messaging || !("Notification" in window)) return () => {};

  return onMessage(messaging, (payload) => {
    if (Notification.permission !== "granted") return;
    if (!document.hidden) return;
    const senderId = payload.data?.senderId;
    if (senderId && senderId === currentUserId) return;

    const title = payload.notification?.title || "Pulse Chat";
    const body = payload.notification?.body || "New message";
    new Notification(title, {
      body,
      tag: payload.data?.conversationId || "pulse-chat-message"
    });
  });
};
