import { motion } from "framer-motion";
import {
  Archive,
  Bell,
  BellOff,
  Download,
  ExternalLink,
  FileText,
  Image,
  LogOut,
  Music,
  Pin,
  Shield,
  Trash2,
  UserPlus,
  Users,
  Video
} from "lucide-react";
import { useMemo } from "react";
import { conversationApi } from "../../api/conversationApi";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { conversationAvatarUser, conversationTitle, otherParticipants, ownState } from "../../utils/conversation";
import { relativeTime } from "../../utils/format";
import Avatar from "../shared/Avatar";

const mediaKinds = new Set(["image", "video", "file", "audio"]);

const formatBytes = (bytes) => {
  if (!bytes) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(size >= 10 || unit === 0 ? 0 : 1)} ${units[unit]}`;
};

const getMediaType = (attachment, message) => {
  const mime = attachment?.mimeType || "";
  if (mime.startsWith("image/") || message.type === "image") return "image";
  if (mime.startsWith("video/") || message.type === "video") return "video";
  if (mime.startsWith("audio/") || message.type === "audio") return "audio";
  return "file";
};

const collectSharedMedia = (messageList = []) =>
  messageList.flatMap((message) => {
    const attachments = message.attachments || [];
    const legacyUrl = message.fileUrl || message.mediaUrl;
    const realAttachments = legacyUrl && attachments.length === 0 ? [{ url: legacyUrl, name: message.text || "Attachment" }] : attachments;

    if (!mediaKinds.has(message.type) && realAttachments.length === 0) return [];

    return realAttachments
      .filter((attachment) => attachment?.url)
      .map((attachment, index) => ({
        id: `${message._id}-${index}`,
        messageId: message._id,
        url: attachment.url,
        name: attachment.name || message.text || "Attachment",
        mimeType: attachment.mimeType || "",
        size: attachment.size,
        createdAt: message.createdAt,
        type: getMediaType(attachment, message)
      }));
  });

const MediaSkeleton = () => (
  <div className="mt-4 rounded-3xl bg-white/60 p-3 dark:bg-white/5 sm:p-4">
    <div className="mb-3 h-4 w-28 animate-pulse rounded-full bg-slate-200 dark:bg-white/10" />
    <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="aspect-square animate-pulse rounded-xl bg-slate-200/80 dark:bg-white/10" />
      ))}
    </div>
  </div>
);

const FileIcon = ({ type }) => {
  if (type === "audio") return <Music size={18} />;
  if (type === "video") return <Video size={18} />;
  return <FileText size={18} />;
};

const SharedMediaSection = ({ isLoading, media, mediaError, onPreview }) => {
  const visualMedia = media.filter((item) => item.type === "image" || item.type === "video");
  const files = media.filter((item) => item.type !== "image" && item.type !== "video");

  if (isLoading) return <MediaSkeleton />;
  if (mediaError) return null;
  if (media.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      className="mt-4 max-w-full overflow-hidden rounded-3xl bg-white/60 p-3 dark:bg-white/5 sm:p-4 md:p-5"
    >
      <h4 className="mb-3 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
        <Image size={16} /> Shared media
      </h4>

      {visualMedia.length > 0 && (
        <div className="grid max-w-full grid-cols-2 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {visualMedia.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => (item.type === "image" ? onPreview?.(item) : window.open(item.url, "_blank", "noopener,noreferrer"))}
              className="group aspect-square min-w-0 overflow-hidden rounded-xl bg-slate-100 text-left ring-1 ring-black/5 transition hover:scale-[1.02] dark:bg-white/10 dark:ring-white/10"
              title={item.name}
            >
              {item.type === "image" ? (
                <img src={item.url} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="relative h-full w-full">
                  <video src={item.url} className="h-full w-full object-cover" muted preload="metadata" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                    <Video size={24} />
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      )}

      {files.length > 0 && (
        <div className={`${visualMedia.length > 0 ? "mt-4" : ""} space-y-2`}>
          {files.map((item) => (
            <div key={item.id} className="flex min-w-0 items-center gap-3 rounded-2xl bg-white/70 p-3 dark:bg-white/10">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-200">
                <FileIcon type={item.type} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{item.name}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{item.mimeType || "Uploaded file"} {formatBytes(item.size)}</p>
              </div>
              <a
                className="icon-btn h-11 w-11 bg-white/80 dark:bg-white/10"
                href={item.url}
                target="_blank"
                rel="noreferrer"
                download
                title="Open or download file"
              >
                {item.type === "file" ? <Download size={18} /> : <ExternalLink size={18} />}
              </a>
            </div>
          ))}
        </div>
      )}
    </motion.section>
  );
};

const DetailsPanel = ({ open, onClose, onPreview }) => {
  const user = useAuthStore((state) => state.user);
  const { activeConversation, upsertConversation, removeConversation, messages, loadingMessages } = useChatStore();
  const conversationId = activeConversation?._id;
  const hasLoadedMessages = Object.prototype.hasOwnProperty.call(messages, conversationId);
  const { sharedMedia, mediaError } = useMemo(() => {
    try {
      return { sharedMedia: collectSharedMedia(messages[conversationId] || []), mediaError: null };
    } catch (error) {
      return { sharedMedia: [], mediaError: error };
    }
  }, [messages, conversationId]);
  const isMediaLoading = loadingMessages && !hasLoadedMessages;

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
    <aside className={`${open ? "fixed inset-y-0 right-0 z-40 flex h-dvh w-full max-w-full sm:max-w-md lg:static lg:z-auto lg:w-80 lg:max-w-none xl:w-96 2xl:w-[26rem]" : "hidden lg:flex lg:w-80 xl:w-96 2xl:w-[26rem]"} max-h-dvh min-w-0 flex-col overflow-hidden border-l border-white/60 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/70`}>
      <div className="flex items-center justify-between border-b border-white/60 p-4 dark:border-white/10">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">Details</h2>
        <button className="icon-btn lg:hidden" onClick={onClose} title="Close" aria-label="Close details panel"><LogOut size={18} /></button>
      </div>
      <div className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden p-3 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-4 md:p-5">
        <div className="flex flex-col items-center text-center">
          <Avatar user={avatarUser} size="h-24 w-24" online={avatarUser?.isOnline} />
          <h3 className="mt-4 max-w-full break-words text-xl font-black text-slate-950 dark:text-white">{conversationTitle(activeConversation, user)}</h3>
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

        <div className="mt-6 max-w-full overflow-hidden rounded-3xl bg-white/60 p-4 dark:bg-white/5">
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

        <SharedMediaSection isLoading={isMediaLoading} media={sharedMedia} mediaError={mediaError} onPreview={onPreview} />

        <div className="mt-4 max-w-full overflow-hidden rounded-3xl bg-white/60 p-4 dark:bg-white/5">
          <h4 className="mb-2 flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white"><UserPlus size={16} /> Group tools</h4>
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">Admins can rename groups, upload a group photo, and add or remove members through the conversation API.</p>
        </div>
      </div>
    </aside>
  );
};

export default DetailsPanel;
