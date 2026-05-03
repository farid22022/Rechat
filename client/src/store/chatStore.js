import { create } from "zustand";
import { conversationApi } from "../api/conversationApi";
import { messageApi } from "../api/messageApi";

const sortConversations = (items) =>
  [...items].sort((a, b) => Number(b.memberStates?.find((s) => s.pinned)?.pinned) - Number(a.memberStates?.find((s) => s.pinned)?.pinned) || new Date(b.updatedAt) - new Date(a.updatedAt));

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversation: null,
  messages: {},
  typing: {},
  loadingConversations: false,
  loadingMessages: false,
  error: "",
  fetchConversations: async () => {
    set({ loadingConversations: true, error: "" });
    try {
      const conversations = await conversationApi.list();
      set({ conversations: sortConversations(conversations), loadingConversations: false });
    } catch (error) {
      set({ error: error.message, loadingConversations: false });
    }
  },
  selectConversation: async (conversation) => {
    set({ activeConversation: conversation });
    await get().fetchMessages(conversation._id);
  },
  fetchMessages: async (conversationId, before) => {
    set({ loadingMessages: true, error: "" });
    try {
      const next = await messageApi.list(conversationId, before);
      set((state) => ({
        messages: {
          ...state.messages,
          [conversationId]: before ? [...next, ...(state.messages[conversationId] || [])] : next
        },
        loadingMessages: false
      }));
    } catch (error) {
      set({ error: error.message, loadingMessages: false });
    }
  },
  upsertConversation: (conversation) =>
    set((state) => ({
      conversations: sortConversations([
        conversation,
        ...state.conversations.filter((item) => item._id !== conversation._id)
      ]),
      activeConversation: state.activeConversation?._id === conversation._id ? conversation : state.activeConversation
    })),
  patchConversation: (conversationId, patch) =>
    set((state) => ({
      conversations: sortConversations(state.conversations.map((item) => (item._id === conversationId ? { ...item, ...patch } : item)))
    })),
  removeConversation: (conversationId) =>
    set((state) => ({
      conversations: state.conversations.filter((item) => item._id !== conversationId),
      activeConversation: state.activeConversation?._id === conversationId ? null : state.activeConversation
    })),
  addMessage: (message) =>
    set((state) => {
      const list = state.messages[message.conversation] || [];
      if (list.some((item) => item._id === message._id)) return state;
      return {
        messages: { ...state.messages, [message.conversation]: [...list, message] },
        conversations: sortConversations(
          state.conversations.map((item) =>
            item._id === message.conversation ? { ...item, lastMessage: message, updatedAt: message.createdAt } : item
          )
        )
      };
    }),
  updateMessage: (message) =>
    set((state) => ({
      messages: {
        ...state.messages,
        [message.conversation]: (state.messages[message.conversation] || []).map((item) =>
          item._id === message._id ? message : item
        )
      }
    })),
  setTyping: (conversationId, userId, isTyping) =>
    set((state) => ({
      typing: {
        ...state.typing,
        [conversationId]: isTyping ? userId : null
      }
    }))
}));
