import Notification from "../models/Notification.js";

const notificationBody = (message) => {
  if (message.text) return message.text.slice(0, 160);
  if (message.type === "audio") return "Sent a voice message";
  if (message.type === "image") return "Sent an image";
  if (message.attachments?.length) return "Sent an attachment";
  return "Sent a message";
};

export const populateNotification = (query) =>
  query
    .populate("sender", "name username avatar")
    .populate("conversation", "type name photo")
    .populate("message", "type text attachments createdAt")
    .populate("story", "type text media background createdAt expiresAt");

export const createMessageNotifications = async ({ conversation, message, sender, io }) => {
  const recipients = conversation.members
    .filter((member) => String(member._id || member) !== String(sender._id || sender))
    .filter((member) => {
      const state = conversation.memberStates?.find((item) => String(item.user) === String(member._id || member));
      return !state?.muted;
    });

  await Promise.all(
    recipients.map(async (member) => {
      const recipientId = member._id || member;
      const notification = await Notification.create({
        recipient: recipientId,
        sender: sender._id || sender,
        type: "message",
        title: sender.name || "New message",
        body: notificationBody(message),
        conversation: conversation._id,
        message: message._id
      });
      const hydrated = await populateNotification(Notification.findById(notification._id));
      io?.to(String(recipientId)).emit("notification_received", hydrated);
    })
  );
};

export const createStoryNotifications = async ({ story, recipients, sender, io }) => {
  await Promise.all(
    recipients
      .filter((recipientId) => String(recipientId) !== String(sender._id || sender))
      .map(async (recipientId) => {
        const notification = await Notification.create({
          recipient: recipientId,
          sender: sender._id || sender,
          type: "story",
          title: `${sender.name || "Someone"} added a story`,
          body: story.text || "Tap to view the new story",
          story: story._id
        });
        const hydrated = await populateNotification(Notification.findById(notification._id));
        io?.to(String(recipientId)).emit("notification_received", hydrated);
      })
  );
};
