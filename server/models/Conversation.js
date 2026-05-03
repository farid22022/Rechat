import mongoose from "mongoose";

const memberStateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    unreadCount: { type: Number, default: 0 },
    pinned: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
    muted: { type: Boolean, default: false },
    deletedLocally: { type: Boolean, default: false },
    lastReadAt: { type: Date, default: null }
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ["private", "group"], default: "private" },
    name: { type: String, trim: true, maxlength: 80 },
    photo: { type: String, default: "" },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
    admins: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    memberStates: [memberStateSchema],
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

conversationSchema.index({ members: 1, updatedAt: -1 });

export default mongoose.model("Conversation", conversationSchema);
