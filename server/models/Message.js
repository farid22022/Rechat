import mongoose from "mongoose";

const reactionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    emoji: { type: String, required: true }
  },
  { _id: false }
);

const attachmentSchema = new mongoose.Schema(
  {
    url: String,
    name: String,
    mimeType: String,
    size: Number
  },
  { _id: false }
);

const linkPreviewSchema = new mongoose.Schema(
  {
    url: String,
    title: String,
    description: String,
    image: String,
    siteName: String
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["text", "emoji", "image", "file", "audio", "link"],
      default: "text"
    },
    text: { type: String, default: "" },
    attachments: [attachmentSchema],
    linkPreview: { type: linkPreviewSchema, default: null },
    replyTo: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
    reactions: [reactionSchema],
    seenBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deliveredTo: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    editedAt: { type: Date, default: null },
    deletedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    deletedForEveryone: { type: Boolean, default: false }
  },
  { timestamps: true }
);

messageSchema.index({ conversation: 1, createdAt: -1 });

export default mongoose.model("Message", messageSchema);
