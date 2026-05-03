import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

dotenv.config();
await connectDB();

const demoUsers = [
  ["Mira Stone", "mira", "mira@example.com", "Design lead and late-night playlist curator."],
  ["Noah Vale", "noah", "noah@example.com", "Frontend engineer who names branches too carefully."],
  ["Iris Chen", "iris", "iris@example.com", "Product thinker, coffee loyalist, timezone diplomat."],
  ["Leo Park", "leo", "leo@example.com", "Backend builder with a fondness for clean logs."],
  ["Zara Reed", "zara", "zara@example.com", "Community manager and launch-day calm center."]
];

await Promise.all([User.deleteMany({}), Conversation.deleteMany({}), Message.deleteMany({})]);

const users = await Promise.all(
  demoUsers.map(([name, username, email, bio], index) =>
    User.create({
      name,
      username,
      email,
      password: "password123",
      bio,
      avatar: `https://api.dicebear.com/8.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=${["7c3aed", "0ea5e9", "14b8a6", "f97316", "e11d48"][index]}`
    })
  )
);

const createConversation = async (memberIndexes, options = {}) => {
  const memberIds = memberIndexes.map((index) => users[index]._id);
  const conversation = await Conversation.create({
    type: options.type || "private",
    name: options.name,
    photo: options.photo || "",
    members: memberIds,
    admins: [memberIds[0]],
    createdBy: memberIds[0],
    memberStates: memberIds.map((user) => ({ user, unreadCount: 0 }))
  });

  const samples = options.messages || [
    "Hey, this chat is live now.",
    "Nice. The glassy panels are feeling pretty sharp.",
    "Dropping a demo attachment placeholder for QA."
  ];

  for (const [i, text] of samples.entries()) {
    const sender = memberIds[i % memberIds.length];
    const message = await Message.create({
      conversation: conversation._id,
      sender,
      type: i === 2 ? "file" : "text",
      text,
      attachments:
        i === 2
          ? [{ url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", name: "launch-notes.pdf", mimeType: "application/pdf", size: 13264 }]
          : []
    });
    conversation.lastMessage = message._id;
  }

  await conversation.save();
  return conversation;
};

await createConversation([0, 1]);
await createConversation([0, 2]);
await createConversation([0, 3]);
await createConversation([0, 4]);
await createConversation([1, 2]);
await createConversation([2, 3]);
await createConversation([3, 4]);
await createConversation([0, 1, 2], { type: "group", name: "Launch Room" });
await createConversation([0, 2, 3, 4], { type: "group", name: "Product Studio" });
await createConversation([1, 3, 4], { type: "group", name: "Weekend Build" });

console.log("Seeded 5 users, 10 conversations, and demo messages.");
console.log("Login with mira@example.com / password123");
await mongoose.disconnect();
