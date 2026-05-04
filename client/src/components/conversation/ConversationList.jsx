import { motion } from "framer-motion";
import { Archive, BellOff, Check, Pin, Plus, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { conversationApi } from "../../api/conversationApi";
import { userApi } from "../../api/userApi";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { conversationAvatarUser, conversationTitle, ownState } from "../../utils/conversation";
import { formatTime } from "../../utils/format";
import Avatar from "../shared/Avatar";
import Skeleton from "../shared/Skeleton";
import StoryRail from "../stories/StoryRail";

const ConversationList = ({ onOpenGroup, onOpenStory }) => {
  const user = useAuthStore((state) => state.user);
  const { conversations, activeConversation, selectConversation, loadingConversations, upsertConversation } = useChatStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return conversations;
    return conversations.filter((conversation) => conversationTitle(conversation, user).toLowerCase().includes(term));
  }, [conversations, query, user]);

  const searchPeople = async (value) => {
    setQuery(value);
    if (value.trim().length < 2) return setResults([]);
    setSearching(true);
    const users = await userApi.search(value);
    setResults(users);
    setSearching(false);
  };

  const startPrivate = async (targetId) => {
    const conversation = await conversationApi.private(targetId);
    upsertConversation(conversation);
    selectConversation(conversation);
    setResults([]);
    setQuery("");
  };

  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden border-r border-white/60 bg-white/50 dark:border-white/10 dark:bg-slate-950/35">
      <div className="space-y-3 p-3 sm:space-y-4 sm:p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-950 dark:text-white">Chats</h1>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Private and group rooms</p>
          </div>
          <button className="icon-btn" onClick={onOpenGroup} title="Create group" aria-label="Create group"><Plus size={20} /></button>
        </div>
        <label className="relative block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input className="input pl-10" placeholder="Search chats or people" value={query} onChange={(e) => searchPeople(e.target.value)} />
        </label>
      </div>

      <StoryRail onCreate={onOpenStory} />

      {results.length > 0 && (
        <div className="mx-3 mb-3 max-h-[42dvh] overflow-y-auto rounded-3xl border border-teal-100 bg-teal-50/80 p-2 dark:border-teal-500/20 dark:bg-teal-500/10 sm:mx-4">
          {results.map((result) => (
            <button key={result._id} onClick={() => startPrivate(result._id)} className="flex min-w-0 w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-white/70 dark:hover:bg-white/10">
              <Avatar user={result} online={result.isOnline} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">{result.name}</span>
                <span className="block truncate text-xs text-slate-500">@{result.username}</span>
              </span>
            </button>
          ))}
          {searching && <p className="px-2 pb-2 text-xs text-slate-500">Searching...</p>}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-2 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-3">
        {loadingConversations && Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} className="mb-3 h-20" />)}
        {!loadingConversations && filtered.map((conversation) => {
          const state = ownState(conversation, user._id);
          const avatarUser = conversationAvatarUser(conversation, user);
          const active = activeConversation?._id === conversation._id;
          return (
            <motion.button
              key={conversation._id}
              layout
              whileHover={{ x: 3 }}
              onClick={() => selectConversation(conversation)}
              className={`mb-2 flex w-full min-w-0 items-center gap-2 rounded-3xl p-3 text-left transition sm:gap-3 ${active ? "theme-accent-bg text-white shadow-lg" : "hover:bg-white/75 dark:hover:bg-white/10"}`}
            >
              <Avatar user={avatarUser} online={conversation.type === "private" && avatarUser?.isOnline} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-sm font-black">{conversationTitle(conversation, user)}</span>
                  {conversation.type === "group" && <Users size={14} />}
                </span>
                <span className={`mt-1 block truncate text-xs ${active ? "text-white/80" : "text-slate-500 dark:text-slate-400"}`}>
                  {conversation.lastMessage?.deletedForEveryone ? "Message deleted" : conversation.lastMessage?.text || conversation.lastMessage?.attachments?.[0]?.name || "No messages yet"}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                <span className={`text-[11px] ${active ? "text-white/75" : "text-slate-400"}`}>{formatTime(conversation.updatedAt)}</span>
                <span className="flex items-center gap-1">
                  {state?.pinned && <Pin size={12} />}
                  {state?.muted && <BellOff size={12} />}
                  {state?.archived && <Archive size={12} />}
                  {state?.unreadCount > 0 ? <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold text-white">{state.unreadCount}</span> : <Check size={12} />}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </aside>
  );
};

export default ConversationList;
