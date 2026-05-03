import { useEffect } from "react";
import { getSocket } from "../socket/socket";
import { registerForegroundPushHandler } from "../services/pushNotifications";
import { useAuthStore } from "../store/authStore";
import { useChatStore } from "../store/chatStore";

const hasPushConfig = Boolean(import.meta.env.VITE_FIREBASE_VAPID_KEY);

export const useSocketEvents = () => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const { addMessage, updateMessage, setTyping, fetchConversations } = useChatStore();

  useEffect(() => {
    if (!token || !user) return undefined;
    const socket = getSocket();
    if (!socket.connected) socket.connect();
    socket.emit("setup", { token });

    let unsubscribeForegroundPush = () => {};
    registerForegroundPushHandler(user._id).then((unsubscribe) => {
      unsubscribeForegroundPush = unsubscribe || (() => {});
    });

    const onMessage = (message) => {
      addMessage(message);
      if (!hasPushConfig && document.hidden && Notification.permission === "granted" && message.sender?._id !== user._id) {
        new Notification(message.sender?.name || "New message", { body: message.text || "Sent an attachment" });
      }
    };
    const onUpdated = (message) => updateMessage(message);
    const onTyping = ({ conversationId, userId }) => setTyping(conversationId, userId, true);
    const onStopTyping = ({ conversationId, userId }) => setTyping(conversationId, userId, false);
    const onConversation = () => fetchConversations();

    socket.on("message_received", onMessage);
    socket.on("message_updated", onUpdated);
    socket.on("message_deleted", onUpdated);
    socket.on("typing_received", onTyping);
    socket.on("stop_typing_received", onStopTyping);
    socket.on("conversation_updated", onConversation);
    socket.on("message_seen", onConversation);
    socket.on("user_status_changed", onConversation);

    return () => {
      socket.off("message_received", onMessage);
      socket.off("message_updated", onUpdated);
      socket.off("message_deleted", onUpdated);
      socket.off("typing_received", onTyping);
      socket.off("stop_typing_received", onStopTyping);
      socket.off("conversation_updated", onConversation);
      socket.off("message_seen", onConversation);
      socket.off("user_status_changed", onConversation);
      unsubscribeForegroundPush();
    };
  }, [addMessage, fetchConversations, setTyping, token, updateMessage, user]);
};
