import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { markConversationSeen, populateMessage } from "../controllers/messageController.js";
import { sanitizeText } from "../utils/validators.js";
import { fetchLinkPreview } from "../utils/linkPreview.js";
import { createMessageNotifications } from "../utils/notifications.js";
import { sendMessagePush } from "../utils/pushNotifications.js";

const onlineUsers = new Map();

const getUserFromToken = async (token) => {
  if (!token) return null;
  const decoded = jwt.verify(token, process.env.JWT_SECRET || "change-this-secret");
  return User.findById(decoded.id).select("-password");
};

const conversationRoomsForUser = async (userId) => {
  const conversations = await Conversation.find({ members: userId }).select("_id");
  return conversations.map((conversation) => String(conversation._id));
};

const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    socket.emit("connected");

    socket.on("setup", async ({ token } = {}) => {
      try {
        const user = await getUserFromToken(token);
        if (!user) return;

        socket.userId = String(user._id);
        socket.join(socket.userId);
        const rooms = await conversationRoomsForUser(user._id);
        rooms.forEach((room) => socket.join(room));

        onlineUsers.set(socket.userId, socket.id);
        user.isOnline = true;
        user.lastActive = new Date();
        await user.save();
        io.emit("user_status_changed", { userId: socket.userId, isOnline: true, lastActive: user.lastActive });
      } catch {
        socket.emit("auth_error", "Socket authentication failed");
      }
    });

    socket.on("join_conversation", (conversationId) => socket.join(conversationId));
    socket.on("leave_conversation", (conversationId) => socket.leave(conversationId));

    socket.on("typing", ({ conversationId }) => {
      socket.to(conversationId).emit("typing_received", { conversationId, userId: socket.userId });
    });

    socket.on("stop_typing", ({ conversationId }) => {
      socket.to(conversationId).emit("stop_typing_received", { conversationId, userId: socket.userId });
    });

    socket.on("send_message", async (payload = {}, ack) => {
      try {
        if (!socket.userId) throw new Error("Socket is not authenticated");
        const conversation = await Conversation.findById(payload.conversationId);
        if (!conversation || !conversation.members.some((member) => member.equals(socket.userId))) {
          throw new Error("Conversation not found");
        }

        const text = sanitizeText(payload.text || "");
        const message = await Message.create({
          conversation: conversation._id,
          sender: socket.userId,
          type: payload.type || "text",
          text,
          attachments: payload.attachments || [],
          linkPreview: text ? await fetchLinkPreview(text) : null,
          replyTo: payload.replyTo || null,
          seenBy: [socket.userId],
          deliveredTo: conversation.members.filter((member) => !member.equals(socket.userId))
        });

        conversation.lastMessage = message._id;
        conversation.memberStates.forEach((state) => {
          state.deletedLocally = false;
          if (!state.user.equals(socket.userId)) state.unreadCount += 1;
        });
        await conversation.save();

        const hydratedMessage = await populateMessage(Message.findById(message._id));
        io.to(String(conversation._id)).emit("message_received", hydratedMessage);
        io.to(String(conversation._id)).emit("conversation_updated", { conversationId: String(conversation._id) });
        const sender = await User.findById(socket.userId).select("name username avatar");
        createMessageNotifications({ conversation, message: hydratedMessage, sender, io }).catch((error) => {
          console.warn("In-app notification failed:", error.message);
        });
        sendMessagePush({ conversation, message: hydratedMessage, sender }).catch((error) => {
          console.warn("Push notification failed:", error.message);
        });
        ack?.({ ok: true, message: hydratedMessage });
      } catch (error) {
        ack?.({ ok: false, message: error.message });
      }
    });

    socket.on("mark_seen", async ({ conversationId }) => {
      if (!socket.userId || !conversationId) return;
      const conversation = await markConversationSeen(conversationId, socket.userId);
      io.to(conversationId).emit("message_seen", { conversationId, userId: socket.userId });
      if (conversation) io.to(conversationId).emit("conversation_updated", { conversationId });
    });

    socket.on("user_online", async () => {
      if (!socket.userId) return;
      await User.findByIdAndUpdate(socket.userId, { isOnline: true, lastActive: new Date() });
      io.emit("user_status_changed", { userId: socket.userId, isOnline: true, lastActive: new Date() });
    });

    socket.on("user_offline", async () => {
      if (!socket.userId) return;
      await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastActive: new Date() });
      io.emit("user_status_changed", { userId: socket.userId, isOnline: false, lastActive: new Date() });
    });

    socket.on("disconnect", async () => {
      if (!socket.userId) return;
      onlineUsers.delete(socket.userId);
      const lastActive = new Date();
      await User.findByIdAndUpdate(socket.userId, { isOnline: false, lastActive });
      io.emit("user_status_changed", { userId: socket.userId, isOnline: false, lastActive });
    });
  });
};

export default registerSocketHandlers;
