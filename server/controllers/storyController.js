import Conversation from "../models/Conversation.js";
import Story from "../models/Story.js";
import { fileUrl } from "../middleware/uploadMiddleware.js";
import { sanitizeText } from "../utils/validators.js";
import { createStoryNotifications } from "../utils/notifications.js";

const populateStory = (query) =>
  query
    .populate("author", "name username avatar isOnline")
    .populate("viewers.user", "name username avatar");

const storyRecipientsFor = async (userId) => {
  const conversations = await Conversation.find({ members: userId }).select("members");
  return [
    ...new Set(
      conversations.flatMap((conversation) =>
        conversation.members.map((member) => String(member)).filter((memberId) => memberId !== String(userId))
      )
    )
  ];
};

export const getStories = async (req, res, next) => {
  try {
    const contactIds = await storyRecipientsFor(req.user._id);
    const stories = await populateStory(
      Story.find({
        expiresAt: { $gt: new Date() },
        author: { $in: [req.user._id, ...contactIds] }
      }).sort({ createdAt: 1 })
    );

    const grouped = stories.reduce((items, story) => {
      const authorId = String(story.author._id);
      const current = items.find((item) => String(item.author._id) === authorId);
      if (current) current.stories.push(story);
      else items.push({ author: story.author, stories: [story] });
      return items;
    }, []);

    res.json(grouped);
  } catch (error) {
    next(error);
  }
};

export const createStory = async (req, res, next) => {
  try {
    const text = sanitizeText(req.body.text || "").slice(0, 280);
    const file = req.file;

    if (!text && !file) {
      const error = new Error("Story text or media is required");
      error.statusCode = 400;
      throw error;
    }

    const type = file?.mimetype?.startsWith("video/") ? "video" : file ? "image" : "text";
    const story = await Story.create({
      author: req.user._id,
      type,
      text,
      media: file
        ? {
            url: fileUrl(req, file),
            name: file.originalname,
            mimeType: file.mimetype,
            size: file.size
          }
        : undefined,
      background: req.body.background || req.user.settings?.themeColor || "#14b8a6"
    });

    const hydrated = await populateStory(Story.findById(story._id));
    const recipients = await storyRecipientsFor(req.user._id);
    const io = req.app.get("io");
    [String(req.user._id), ...recipients].forEach((recipientId) => {
      io?.to(recipientId).emit("story_created", hydrated);
    });
    createStoryNotifications({ story: hydrated, recipients, sender: req.user, io }).catch((error) => {
      console.warn("Story notification failed:", error.message);
    });

    res.status(201).json(hydrated);
  } catch (error) {
    next(error);
  }
};

export const markStoryViewed = async (req, res, next) => {
  try {
    const story = await Story.findById(req.params.id);
    if (!story || story.expiresAt <= new Date()) {
      const error = new Error("Story not found");
      error.statusCode = 404;
      throw error;
    }

    if (!story.author.equals(req.user._id) && !story.viewers.some((viewer) => viewer.user.equals(req.user._id))) {
      story.viewers.push({ user: req.user._id });
      await story.save();
    }

    res.json(await populateStory(Story.findById(story._id)));
  } catch (error) {
    next(error);
  }
};

export const deleteStory = async (req, res, next) => {
  try {
    const story = await Story.findOneAndDelete({ _id: req.params.id, author: req.user._id });
    if (!story) {
      const error = new Error("Story not found");
      error.statusCode = 404;
      throw error;
    }
    req.app.get("io")?.emit("story_deleted", { storyId: req.params.id });
    res.json({ ok: true });
  } catch (error) {
    next(error);
  }
};
