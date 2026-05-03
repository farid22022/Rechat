import { motion } from "framer-motion";
import { Copy, Download, Edit3, Forward, Reply, Trash2 } from "lucide-react";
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
    <motion.div initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`group flex gap-2 ${mine ? "justify-end" : "justify-start"}`}>
      {!mine && <Avatar user={message.sender} size="h-9 w-9" />}
      <div className={`relative max-w-[76%] ${mine ? "items-end" : "items-start"} flex flex-col`}>
        {message.replyTo && <div className="mb-1 max-w-full truncate rounded-2xl bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-white/10 dark:text-slate-300">Replying to {message.replyTo.text || "attachment"}</div>}
        <div onMouseEnter={() => setActions(true)} onMouseLeave={() => setActions(false)} className={`rounded-[1.45rem] px-4 py-3 shadow-sm ${mine ? "rounded-br-md bg-teal-500 text-white" : "rounded-bl-md bg-white text-slate-900 dark:bg-white/10 dark:text-white"}`}>
          {message.deletedForEveryone ? (
            <p className="text-sm italic opacity-70">This message was deleted</p>
          ) : editing ? (
            <div className="flex gap-2">
              <input className="min-w-0 rounded-xl px-3 py-2 text-sm text-slate-900" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="text-xs font-bold" onClick={saveEdit}>Save</button>
            </div>
          ) : (
            <>
              {message.text && <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.text}</p>}
              {message.attachments?.map((file) =>
                file.mimeType?.startsWith("image/") ? (
                  <button key={file.url} onClick={() => onPreview(file)} className="mt-2 block overflow-hidden rounded-2xl">
                    <img src={file.url} alt={file.name} className="max-h-80 object-cover" />
                  </button>
                ) : (
                  <a key={file.url} href={file.url} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 rounded-2xl bg-black/10 px-3 py-2 text-sm">
                    <Download size={16} /> {file.name || "Download file"}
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
          <div className={`absolute top-1/2 flex -translate-y-1/2 gap-1 ${mine ? "right-full mr-2" : "left-full ml-2"}`}>
            <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="React" onClick={() => setPicker(!picker)}>+</button>
            <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Reply" onClick={() => onReply(message)}><Reply size={14} /></button>
            <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Copy" onClick={() => navigator.clipboard?.writeText(message.text || "")}><Copy size={14} /></button>
            <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Forward"><Forward size={14} /></button>
            {mine && <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Edit" onClick={() => setEditing(true)}><Edit3 size={14} /></button>}
            <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Delete for me" onClick={() => remove(false)}><Trash2 size={14} /></button>
            {mine && <button className="icon-btn h-8 w-8 bg-white dark:bg-slate-900" title="Delete for everyone" onClick={() => remove(true)}><Trash2 size={14} /></button>}
          </div>
        )}
        {picker && <ReactionPicker onPick={react} />}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
