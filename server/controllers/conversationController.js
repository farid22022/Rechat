import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import User from "../models/User.js";
import { fileUrl } from "../middleware/uploadMiddleware.js";
import { sanitizeText } from "../utils/validators.js";

const populateConversation = (query) =>
  query
    .populate("members", "name username avatar isOnline lastActive settings")
    .populate("admins", "name username avatar")
    .populate({
      path: "lastMessage",
      populate: { path: "sender", select: "name username avatar" }
    });

const ensureMember = async (conversationId, userId) => {
  const conversation = await populateConversation(Conversation.findById(conversationId));
  if (!conversation || !conversation.members.some((m) => m._id.equals(userId))) {
    const error = new Error("Conversation not found");
    error.statusCode = 404;
    throw error;
  }
  return conversation;
};

const statesFor = (memberIds) =>
  memberIds.map((user) => ({
    user,
    unreadCount: 0,
    pinned: false,
    archived: false,
    muted: false,
    deletedLocally: false
  }));

export const getConversations = async (req, res, next) => {
  try {
    const conversations = await populateConversation(
      Conversation.find({
        members: req.user._id
      }).sort({ updatedAt: -1 })
    );
    res.json(
      conversations.filter((conversation) => {
        const state = conversation.memberStates.find((item) => item.user.equals(req.user._id));
        return !state?.deletedLocally;
      })
    );
  } catch (error) {
    next(error);
  }
};

export const createPrivateConversation = async (req, res, next) => {
  try {
    const targetId = req.body.userId;
    if (!targetId || targetId === String(req.user._id)) {
      const error = new Error("A valid userId is required");
      error.statusCode = 400;
      throw error;
    }

    const target = await User.findById(targetId);
    if (!target) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }

    let conversation = await Conversation.findOne({
      type: "private",
      members: { $all: [req.user._id, targetId], $size: 2 }
    });

    if (!conversation) {
      conversation = await Conversation.create({
        type: "private",
        members: [req.user._id, targetId],
        memberStates: statesFor([req.user._id, targetId]),
        admins: [req.user._id],
        createdBy: req.user._id
      });
    }

    res.status(201).json(await populateConversation(Conversation.findById(conversation._id)));
  } catch (error) {
    next(error);
  }
};

export const createGroupConversation = async (req, res, next) => {
  try {
    const name = sanitizeText(req.body.name || "");
    const incomingMembers = req.body.memberIds || req.body["memberIds[]"] || [];
    const memberIds = Array.isArray(incomingMembers) ? incomingMembers : [incomingMembers];
    const uniqueMembers = [...new Set([String(req.user._id), ...memberIds])];
    if (!name || uniqueMembers.length < 3) {
      const error = new Error("Group name and at least two other members are required");
      error.statusCode = 400;
      throw error;
    }

    const conversation = await Conversation.create({
      type: "group",
      name,
      photo: req.file ? fileUrl(req, req.file) : "",
      members: uniqueMembers,
      admins: [req.user._id],
      memberStates: statesFor(uniqueMembers),
      createdBy: req.user._id
    });

    res.status(201).json(await populateConversation(Conversation.findById(conversation._id)));
  } catch (error) {
    next(error);
  }
};

export const getConversation = async (req, res, next) => {
  try {
    res.json(await ensureMember(req.params.id, req.user._id));
  } catch (error) {
    next(error);
  }
};

export const updateConversation = async (req, res, next) => {
  try {
    const conversation = await ensureMember(req.params.id, req.user._id);
    const ownState = conversation.memberStates.find((state) => state.user.equals(req.user._id));

    ["pinned", "archived", "muted", "deletedLocally"].forEach((key) => {
      if (req.body[key] !== undefined && ownState) ownState[key] = Boolean(req.body[key]);
    });

    if (conversation.type === "group") {
      const isAdmin = conversation.admins.some((admin) => admin._id.equals(req.user._id));
      if (!isAdmin && (req.body.name || req.file || req.body.addMembers || req.body.removeMembers)) {
        const error = new Error("Only group admins can edit group details");
        error.statusCode = 403;
        throw error;
      }

      if (req.body.name) conversation.name = sanitizeText(req.body.name).slice(0, 80);
      if (req.file) conversation.photo = fileUrl(req, req.file);
      if (Array.isArray(req.body.addMembers)) {
        req.body.addMembers.forEach((id) => {
          if (!conversation.members.some((member) => member._id.equals(id))) {
            conversation.members.push(id);
            conversation.memberStates.push({ user: id });
          }
        });
      }
      if (Array.isArray(req.body.removeMembers)) {
        conversation.members = conversation.members.filter((member) => !req.body.removeMembers.includes(String(member._id)));
        conversation.memberStates = conversation.memberStates.filter((state) => !req.body.removeMembers.includes(String(state.user)));
      }
    }

    await conversation.save();
    const updated = await populateConversation(Conversation.findById(conversation._id));
    req.app.get("io")?.to(String(conversation._id)).emit("conversation_updated", { conversationId: String(conversation._id) });
    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await ensureMember(req.params.id, req.user._id);
    const state = conversation.memberStates.find((item) => item.user.equals(req.user._id));
    if (state) state.deletedLocally = true;
    await conversation.save();
    req.app.get("io")?.to(String(conversation._id)).emit("conversation_updated", { conversationId: String(conversation._id) });
    res.json({ message: "Conversation deleted locally" });
  } catch (error) {
    next(error);
  }
};

export { ensureMember, populateConversation };
