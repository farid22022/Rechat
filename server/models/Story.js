import mongoose from "mongoose";

const viewerSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    viewedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const storySchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, enum: ["text", "image", "video"], default: "text" },
    text: { type: String, default: "", maxlength: 280 },
    media: {
      url: { type: String, default: "" },
      name: { type: String, default: "" },
      mimeType: { type: String, default: "" },
      size: { type: Number, default: 0 }
    },
    background: { type: String, default: "#14b8a6" },
    viewers: [viewerSchema],
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      index: { expires: 0 }
    }
  },
  { timestamps: true }
);

storySchema.index({ expiresAt: 1, createdAt: -1 });

export default mongoose.model("Story", storySchema);
