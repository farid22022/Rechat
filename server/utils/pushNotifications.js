import admin from "../config/firebaseAdmin.js";
import User from "../models/User.js";

const messageBody = (message) => {
  if (message.text) return message.text.slice(0, 120);
  if (message.type === "audio") return "Sent a voice message";
  if (message.type === "image") return "Sent an image";
  if (message.attachments?.length) return "Sent an attachment";
  return "Sent a message";
};

export const sendMessagePush = async ({ conversation, message, sender }) => {
  const recipientIds = conversation.members
    .filter((member) => String(member._id || member) !== String(sender._id || sender))
    .map((member) => member._id || member);

  if (recipientIds.length === 0) return;

  const recipients = await User.find({
    _id: { $in: recipientIds },
    "settings.notifications": { $ne: false },
    "settings.desktopNotifications": { $ne: false },
    pushTokens: { $exists: true, $ne: [] }
  }).select("pushTokens");

  const tokens = recipients.flatMap((user) => user.pushTokens.map((item) => item.token)).filter(Boolean);
  if (tokens.length === 0) return;

  const response = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: {
      title: sender.name || "Pulse Chat",
      body: messageBody(message)
    },
    webpush: {
      fcmOptions: {
        link: `${process.env.CLIENT_APP_URL || process.env.CLIENT_URL?.split(",")[0] || "http://localhost:5173"}/chat`
      },
      notification: {
        tag: String(conversation._id),
        renotify: true
      }
    },
    data: {
      conversationId: String(conversation._id),
      messageId: String(message._id),
      senderId: String(sender._id || sender)
    }
  });

  const invalidTokens = response.responses
    .map((item, index) => {
      const code = item.error?.code || "";
      return code.includes("registration-token-not-registered") || code.includes("invalid-registration-token") ? tokens[index] : null;
    })
    .filter(Boolean);

  if (invalidTokens.length > 0) {
    await User.updateMany(
      { "pushTokens.token": { $in: invalidTokens } },
      { $pull: { pushTokens: { token: { $in: invalidTokens } } } }
    );
  }
};
