export const ownState = (conversation, userId) =>
  conversation?.memberStates?.find((state) => String(state.user?._id || state.user) === String(userId));

export const conversationTitle = (conversation, user) => {
  if (!conversation) return "";
  if (conversation.type === "group") return conversation.name || "Group chat";
  const other = conversation.members?.find((member) => member._id !== user?._id);
  return other?.name || "Private chat";
};

export const conversationAvatarUser = (conversation, user) => {
  if (!conversation || conversation.type === "group") return { name: conversation?.name, avatar: conversation?.photo };
  return conversation.members?.find((member) => member._id !== user?._id) || {};
};

export const otherParticipants = (conversation, user) =>
  conversation?.members?.filter((member) => member._id !== user?._id) || [];
