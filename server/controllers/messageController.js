import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import { fileUrl } from "../middleware/uploadMiddleware.js";
import { sanitizeText } from "../utils/validators.js";
import { fetchLinkPreview } from "../utils/linkPreview.js";
import { createMessageNotifications } from "../utils/notifications.js";
import { sendMessagePush } from "../utils/pushNotifications.js";
import { ensureMember, populateConversation } from "./conversationController.js";

const populateMessage = (query) =>
  query
    .populate("sender", "name username avatar")
    .populate("replyTo")
    .populate("reactions.user", "name username avatar")
    .populate("seenBy", "name username avatar");

export const getMessages = async (req, res, next) => {
  try {
    await ensureMember(req.params.conversationId, req.user._id);
    const limit = Math.min(Number(req.query.limit) || 30, 80);
    const before = req.query.before ? { createdAt: { $lt: new Date(req.query.before) } } : {};
    const messages = await populateMessage(
      Message.find({
        conversation: req.params.conversationId,
        deletedFor: { $ne: req.user._id },
        ...before
      })
        .sort({ createdAt: -1 })
        .limit(limit)
    );

    res.json(messages.reverse());
  } catch (error) {
    next(error);
  }
};

export const createMessage = async (req, res, next) => {
  try {
    const conversation = await ensureMember(req.body.conversationId, req.user._id);
    const attachments = (req.files || []).map((file) => ({
      url: fileUrl(req, file),
      name: file.originalname,
      mimeType: file.mimetype,
      size: file.size
    }));
    const text = sanitizeText(req.body.text || "");
    const firstMime = attachments[0]?.mimeType || "";
    const type = req.body.type || (firstMime.startsWith("image/") ? "image" : firstMime.startsWith("audio/") ? "audio" : attachments.length ? "file" : "text");
    const linkPreview = text ? await fetchLinkPreview(text) : null;

    if (!text && attachments.length === 0 && type !== "audio") {
      const error = new Error("Message text or attachment is required");
      error.statusCode = 400;
      throw error;
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user._id,
      type,
      text,
      attachments,
      linkPreview,
      replyTo: req.body.replyTo || null,
      seenBy: [req.user._id],
      deliveredTo: conversation.members.filter((member) => !member._id.equals(req.user._id)).map((member) => member._id)
    });

    conversation.lastMessage = message._id;
    conversation.memberStates.forEach((state) => {
      state.deletedLocally = false;
      if (!state.user.equals(req.user._id)) state.unreadCount += 1;
    });
    await conversation.save();

    const hydratedMessage = await populateMessage(Message.findById(message._id));
    const io = req.app.get("io");
    io?.to(String(conversation._id)).emit("message_received", hydratedMessage);
    io?.to(String(conversation._id)).emit("conversation_updated", { conversationId: String(conversation._id) });
    createMessageNotifications({ conversation, message: hydratedMessage, sender: req.user, io }).catch((error) => {
      console.warn("In-app notification failed:", error.message);
    });
    sendMessagePush({ conversation, message: hydratedMessage, sender: req.user }).catch((error) => {
      console.warn("Push notification failed:", error.message);
    });
    res.status(201).json(hydratedMessage);
  } catch (error) {
    next(error);
  }
};

export const updateMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      const error = new Error("Message not found");
      error.statusCode = 404;
      throw error;
    }
    await ensureMember(message.conversation, req.user._id);
    if (!message.sender.equals(req.user._id)) {
      const error = new Error("Only the sender can edit this message");
      error.statusCode = 403;
      throw error;
    }

    message.text = sanitizeText(req.body.text || message.text);
    message.linkPreview = message.text ? await fetchLinkPreview(message.text) : null;
    message.editedAt = new Date();
    await message.save();

    const updated = await populateMessage(Message.findById(message._id));
    req.app.get("io")?.to(String(message.conversation)).emit("message_updated", updated);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      const error = new Error("Message not found");
      error.statusCode = 404;
      throw error;
    }
    await ensureMember(message.conversation, req.user._id);

    if (req.query.everyone === "true") {
      if (!message.sender.equals(req.user._id)) {
        const error = new Error("Only the sender can delete for everyone");
        error.statusCode = 403;
        throw error;
      }
      message.deletedForEveryone = true;
      message.text = "";
      message.attachments = [];
    } else if (!message.deletedFor.some((user) => user.equals(req.user._id))) {
      message.deletedFor.push(req.user._id);
    }

    await message.save();
    const updated = await populateMessage(Message.findById(message._id));
    req.app.get("io")?.to(String(message.conversation)).emit("message_deleted", updated);
    req.app.get("io")?.to(String(message.conversation)).emit("conversation_updated", { conversationId: String(message.conversation) });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const reactToMessage = async (req, res, next) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      const error = new Error("Message not found");
      error.statusCode = 404;
      throw error;
    }
    await ensureMember(message.conversation, req.user._id);

    const existing = message.reactions.find((reaction) => reaction.user.equals(req.user._id));
    if (!req.body.emoji && existing) {
      message.reactions = message.reactions.filter((reaction) => !reaction.user.equals(req.user._id));
    } else if (existing) {
      existing.emoji = req.body.emoji;
    } else if (req.body.emoji) {
      message.reactions.push({ user: req.user._id, emoji: req.body.emoji });
    }

    await message.save();
    const updated = await populateMessage(Message.findById(message._id));
    req.app.get("io")?.to(String(message.conversation)).emit("message_updated", updated);
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const markConversationSeen = async (conversationId, userId) => {
  const conversation = await Conversation.findById(conversationId);
  if (!conversation || !conversation.members.some((member) => member.equals(userId))) return null;
  const state = conversation.memberStates.find((item) => item.user.equals(userId));
  if (state) {
    state.unreadCount = 0;
    state.lastReadAt = new Date();
  }
  await Message.updateMany(
    { conversation: conversationId, seenBy: { $ne: userId } },
    { $addToSet: { seenBy: userId } }
  );
  await conversation.save();
  return populateConversation(Conversation.findById(conversationId));
};

export { populateMessage };
