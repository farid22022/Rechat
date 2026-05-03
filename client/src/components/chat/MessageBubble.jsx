import { motion } from "framer-motion";
import { Copy, Download, Edit3, ExternalLink, Forward, Reply, Trash2 } from "lucide-react";
import { useState } from "react";
import { messageApi } from "../../api/messageApi";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { formatTime } from "../../utils/format";
import Avatar from "../shared/Avatar";
import ReactionPicker from "./ReactionPicker";

const MessageBubble = ({ message, onReply, onPreview }) => {
  const user = useAuthStore((state) => state.user);
  const updateMessage = useChatStore((state) => state.updateMessage);
  const mine = message.sender?._id === user._id;
  const [actions, setActions] = useState(false);
  const [picker, setPicker] = useState(false);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(message.text || "");

  const react = async (emoji) => {
    const updated = await messageApi.react(message._id, emoji);
    updateMessage(updated);
    setPicker(false);
  };

  const saveEdit = async () => {
    const updated = await messageApi.update(message._id, text);
    updateMessage(updated);
    setEditing(false);
  };

  const remove = async (everyone) => {
    const updated = await messageApi.remove(message._id, everyone);
    updateMessage(updated);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`group flex min-w-0 gap-2 ${mine ? "justify-end" : "justify-start"}`}>
      {!mine && <Avatar user={message.sender} size="h-8 w-8 sm:h-9 sm:w-9" />}
      <div className={`relative flex max-w-[82%] flex-col sm:max-w-[74%] lg:max-w-[62%] xl:max-w-[58%] ${mine ? "items-end" : "items-start"}`}>
        {message.replyTo && <div className="mb-1 max-w-full truncate rounded-2xl bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-white/10 dark:text-slate-300">Replying to {message.replyTo.text || "attachment"}</div>}
        <div onClick={() => setActions(true)} onMouseEnter={() => setActions(true)} onMouseLeave={() => setActions(false)} className={`max-w-full rounded-[1.45rem] px-3 py-2.5 shadow-sm sm:px-4 sm:py-3 ${mine ? "theme-accent-bg rounded-br-md text-white" : "rounded-bl-md bg-white text-slate-900 dark:bg-white/10 dark:text-white"}`}>
          {message.deletedForEveryone ? (
            <p className="text-sm italic opacity-70">This message was deleted</p>
          ) : editing ? (
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
              <input className="min-w-0 rounded-xl px-3 py-2 text-base text-slate-900 sm:text-sm" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="min-h-10 text-xs font-bold sm:min-h-0" onClick={saveEdit}>Save</button>
            </div>
          ) : (
            <>
              {message.text && <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.text}</p>}
              {message.linkPreview?.url && (
                <a
                  href={message.linkPreview.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`mt-2 block max-w-full overflow-hidden rounded-2xl bg-black/10 text-left ring-1 ring-black/5 dark:ring-white/10 ${mine ? "text-white" : "text-slate-900 dark:text-white"}`}
                >
                  {message.linkPreview.image && (
                    <img src={message.linkPreview.image} alt="" className="max-h-44 w-full object-cover" loading="lazy" />
                  )}
                  <span className="block min-w-0 p-3">
                    <span className="flex min-w-0 items-center gap-2 text-[11px] font-bold uppercase tracking-wide opacity-70">
                      <ExternalLink size={13} className="shrink-0" />
                      <span className="truncate">{message.linkPreview.siteName || new URL(message.linkPreview.url).hostname}</span>
                    </span>
                    {message.linkPreview.title && <span className="mt-1 block line-clamp-2 text-sm font-black">{message.linkPreview.title}</span>}
                    {message.linkPreview.description && <span className="mt-1 block line-clamp-2 text-xs leading-5 opacity-75">{message.linkPreview.description}</span>}
                  </span>
                </a>
              )}
              {message.attachments?.map((file) =>
                file.mimeType?.startsWith("image/") ? (
                  <button key={file.url} onClick={() => onPreview(file)} className="mt-2 block max-w-full overflow-hidden rounded-2xl">
                    <img src={file.url} alt={file.name} className="max-h-64 w-full max-w-full object-contain sm:max-h-80" />
                  </button>
                ) : file.mimeType?.startsWith("audio/") ? (
                  <div key={file.url} className="mt-2 max-w-full rounded-2xl bg-black/10 p-2">
                    <audio src={file.url} controls className="w-full max-w-full" />
                  </div>
                ) : (
                  <a key={file.url} href={file.url} target="_blank" rel="noreferrer" className="mt-2 flex min-w-0 max-w-full items-center gap-2 rounded-2xl bg-black/10 px-3 py-2 text-sm">
                    <Download size={16} className="shrink-0" /> <span className="truncate">{file.name || "Download file"}</span>
                  </a>
                )
              )}
            </>
          )}
          <div className={`mt-1 text-[11px] ${mine ? "text-white/75" : "text-slate-400"}`}>{formatTime(message.createdAt)} {message.editedAt ? "edited" : ""}</div>
        </div>
        {message.reactions?.length > 0 && (
          <button onClick={() => setPicker(!picker)} className="mt-1 rounded-full bg-white px-2 py-1 text-xs shadow dark:bg-slate-800">
            {Object.entries(message.reactions.reduce((acc, reaction) => ({ ...acc, [reaction.emoji]: (acc[reaction.emoji] || 0) + 1 }), {})).map(([emoji, count]) => `${emoji} ${count}`).join(" ")}
          </button>
        )}
        {actions && !message.deletedForEveryone && (
          <div className={`mt-1 flex max-w-full flex-wrap gap-1 sm:absolute sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 ${mine ? "justify-end sm:right-full sm:mr-2" : "justify-start sm:left-full sm:ml-2"}`}>
            <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="React" aria-label="React" onClick={() => setPicker(!picker)}>+</button>
            <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Reply" aria-label="Reply" onClick={() => onReply(message)}><Reply size={14} /></button>
            <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Copy" aria-label="Copy message text" onClick={() => navigator.clipboard?.writeText(message.text || "")}><Copy size={14} /></button>
            <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Forward" aria-label="Forward"><Forward size={14} /></button>
            {mine && <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Edit" aria-label="Edit message" onClick={() => setEditing(true)}><Edit3 size={14} /></button>}
            <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Delete for me" aria-label="Delete for me" onClick={() => remove(false)}><Trash2 size={14} /></button>
            {mine && <button className="icon-btn h-10 w-10 bg-white dark:bg-slate-900 sm:h-8 sm:w-8" title="Delete for everyone" aria-label="Delete for everyone" onClick={() => remove(true)}><Trash2 size={14} /></button>}
          </div>
        )}
        {picker && <ReactionPicker onPick={react} />}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
