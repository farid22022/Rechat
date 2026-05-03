import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import { fileUrl } from "../middleware/uploadMiddleware.js";
import { normalizeUsername, sanitizeText } from "../utils/validators.js";

export const searchUsers = async (req, res, next) => {
  try {
    const query = sanitizeText(req.query.query || "");
    if (!query) return res.json([]);

    const users = await User.find({
      _id: { $ne: req.user._id, $nin: req.user.blockedUsers || [] },
      $or: [
        { name: { $regex: query, $options: "i" } },
        { username: { $regex: query, $options: "i" } }
      ]
    })
      .select("-password")
      .limit(20);

    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      const error = new Error("User not found");
      error.statusCode = 404;
      throw error;
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const nextUsername = req.body.username ? normalizeUsername(req.body.username) : user.username;

    if (nextUsername !== user.username && (await User.findOne({ username: nextUsername }))) {
      const error = new Error("Username is already taken");
      error.statusCode = 409;
      throw error;
    }

    user.name = req.body.name ? sanitizeText(req.body.name).slice(0, 80) : user.name;
    user.username = nextUsername;
    user.bio = req.body.bio !== undefined ? sanitizeText(req.body.bio).slice(0, 240) : user.bio;
    user.settings = { ...user.settings.toObject?.(), ...req.body.settings };
    if (req.body.password) user.password = req.body.password;
    if (Array.isArray(req.body.blockedUsers)) user.blockedUsers = req.body.blockedUsers;

    await user.save();
    res.json(user);
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("Avatar file is required");
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: fileUrl(req, req.file) },
      { new: true }
    ).select("-password");

    await Conversation.updateMany(
      { members: req.user._id },
      { $set: { updatedAt: new Date() } }
    );

    res.json(user);
  } catch (error) {
    next(error);
  }
};
