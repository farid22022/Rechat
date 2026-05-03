import { Archive, Bell, BellOff, Image, LogOut, Pin, Shield, Trash2, UserPlus, Users } from "lucide-react";
import { conversationApi } from "../../api/conversationApi";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { conversationAvatarUser, conversationTitle, otherParticipants, ownState } from "../../utils/conversation";
import { relativeTime } from "../../utils/format";
import Avatar from "../shared/Avatar";

const DetailsPanel = ({ open, onClose }) => {
  const user = useAuthStore((state) => state.user);
  const { activeConversation, upsertConversation, removeConversation } = useChatStore();
  if (!activeConversation) return null;
  const state = ownState(activeConversation, user._id);
  const avatarUser = conversationAvatarUser(activeConversation, user);

  const update = async (payload) => {
    const next = await conversationApi.update(activeConversation._id, payload);
    upsertConversation(next);
  };

  const remove = async () => {
    await conversationApi.remove(activeConversation._id);
    removeConversation(activeConversation._id);
  };

  return (
    <aside className={`${open ? "fixed inset-y-0 right-0 z-40 flex w-full max-w-sm" : "hidden xl:flex"} h-full flex-col border-l border-white/60 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/70`}>
      <div className="flex items-center justify-between border-b border-white/60 p-4 dark:border-white/10">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">Details</h2>
        <button className="icon-btn xl:hidden" onClick={onClose} title="Close"><LogOut size={18} /></button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="flex flex-col items-center text-center">
          <Avatar user={avatarUser} size="h-24 w-24" online={avatarUser?.isOnline} />
          <h3 className="mt-4 text-xl font-black text-slate-950 dark:text-white">{conversationTitle(activeConversation, user)}</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {activeConversation.type === "group" ? `${activeConversation.members.length} members` : `Last active ${relativeTime(avatarUser?.lastActive)}`}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => update({ pinned: !state?.pinned })}><Pin size={16} /> {state?.pinned ? "Unpin" : "Pin"}</button>
          <button className="btn-ghost" onClick={() => update({ muted: !state?.muted })}>{state?.muted ? <Bell size={16} /> : <BellOff size={16} />} {state?.muted ? "Unmute" : "Mute"}</button>
          <button className="btn-ghost" onClick={() => update({ archived: !state?.archived })}><Archive size={16} /> {state?.archived ? "Restore" : "Archive"}</button>
          <button className="btn-ghost text-rose-600 dark:text-rose-300" onClick={remove}><Trash2 size={16} /> Delete</button>
        </div>

        <div className="mt-6 rounded-3xl bg-white/60 p-4 dark:bg-white/5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Users size={16} /> Members</h4>
          <div className="space-y-3">
            {(activeConversation.type === "group" ? activeConversation.members : otherParticipants(activeConversation, user)).map((member) => (
              <div key={member._id} className="flex items-center gap-3">
                <Avatar user={member} size="h-10 w-10" online={member.isOnline} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{member.name}</p>
                  <p className="text-xs text-slate-500">@{member.username}</p>
                </div>
                {activeConversation.admins?.some((admin) => admin._id === member._id) && <Shield size={15} className="text-teal-500" />}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-white/60 p-4 dark:bg-white/5">
          <h4 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><Image size={16} /> Shared media</h4>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, index) => <div key={index} className="aspect-square rounded-2xl bg-slate-200/80 dark:bg-white/10" />)}
          </div>
        </div>

        <div className="mt-4 rounded-3xl bg-white/60 p-4 dark:bg-white/5">
          <h4 className="mb-2 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><UserPlus size={16} /> Group tools</h4>
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">Admins can rename groups, upload a group photo, and add or remove members through the conversation API.</p>
        </div>
      </div>
    </aside>
  );
};

export default DetailsPanel;
