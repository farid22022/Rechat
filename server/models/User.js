import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const pushTokenSchema = new mongoose.Schema(
  {
    token: { type: String, required: true },
    platform: { type: String, default: "web" },
    userAgent: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
    lastUsedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    username: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 24 },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 6 },
    firebaseUid: { type: String, unique: true, sparse: true },
    authProvider: { type: String, enum: ["local", "firebase-password", "google"], default: "local" },
    avatar: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 240 },
    isOnline: { type: Boolean, default: false },
    lastActive: { type: Date, default: Date.now },
    pushTokens: [pushTokenSchema],
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    settings: {
      showOnlineStatus: { type: Boolean, default: true },
      readReceipts: { type: Boolean, default: true },
      theme: { type: String, default: "dark" },
      themeColor: { type: String, default: "#14b8a6" },
      notifications: { type: Boolean, default: true },
      sound: { type: Boolean, default: true },
      messagePreview: { type: Boolean, default: true },
      desktopNotifications: { type: Boolean, default: true },
      emailNotifications: { type: Boolean, default: false },
      compactMode: { type: Boolean, default: false },
      autoDownloadMedia: { type: Boolean, default: true },
      enterToSend: { type: Boolean, default: true },
      messageRequests: { type: Boolean, default: true },
      profileDiscoverable: { type: Boolean, default: true },
      language: { type: String, default: "English" },
      fontScale: { type: String, enum: ["small", "medium", "large"], default: "medium" },
      chatWallpaper: { type: String, default: "soft" }
    }
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function matchPassword(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.password;
  return user;
};

export default mongoose.model("User", userSchema);
