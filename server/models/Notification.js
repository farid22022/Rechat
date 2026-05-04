import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    type: {
      type: String,
      enum: ["message", "story", "reaction", "system"],
      default: "system"
    },
    title: { type: String, required: true, maxlength: 120 },
    body: { type: String, default: "", maxlength: 240 },
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: "Conversation", default: null },
    message: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
    story: { type: mongoose.Schema.Types.ObjectId, ref: "Story", default: null },
    readAt: { type: Date, default: null }
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, readAt: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
