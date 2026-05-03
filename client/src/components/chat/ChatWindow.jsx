import { AnimatePresence } from "framer-motion";
import { ArrowLeft, FilePlus2, Image, Mic, MoreHorizontal, Send, Smile, Square, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { messageApi } from "../../api/messageApi";
import { getSocket } from "../../socket/socket";
import { useAuthStore } from "../../store/authStore";
import { useChatStore } from "../../store/chatStore";
import { conversationAvatarUser, conversationTitle } from "../../utils/conversation";
import { formatDate } from "../../utils/format";
import Avatar from "../shared/Avatar";
import EmptyState from "../shared/EmptyState";
import Skeleton from "../shared/Skeleton";
import MessageBubble from "./MessageBubble";
import TypingDots from "./TypingDots";

const quickEmojis = ["😊", "😂", "❤️", "👍", "🔥", "🎉", "😍", "🙏", "💯", "👏", "😮", "😢", "🤔", "😎", "✨", "✅"];

const ChatWindow = ({ onBack, onDetails, onPreview, mobileOpen }) => {
  const user = useAuthStore((state) => state.user);
  const { activeConversation, messages, loadingMessages, addMessage, fetchMessages, typing } = useChatStore();
  const listRef = useRef(null);
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const discardRecordingRef = useRef(false);
  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [audioFile, setAudioFile] = useState(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [recording, setRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordingError, setRecordingError] = useState("");
  const [showEmojiTray, setShowEmojiTray] = useState(false);
  const [replyTo, setReplyTo] = useState(null);

  const list = useMemo(() => (activeConversation ? messages[activeConversation._id] || [] : []), [activeConversation, messages]);
  const title = conversationTitle(activeConversation, user);
  const avatarUser = conversationAvatarUser(activeConversation, user);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [list.length, activeConversation?._id]);

  useEffect(() => {
    if (!activeConversation) return;
    const socket = getSocket();
    socket.emit("join_conversation", activeConversation._id);
    socket.emit("mark_seen", { conversationId: activeConversation._id });
    return () => socket.emit("leave_conversation", activeConversation._id);
  }, [activeConversation]);

  useEffect(() => {
    if (!recording) return undefined;
    const timer = setInterval(() => setRecordingSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  useEffect(() => () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, [audioUrl]);

  if (!activeConversation) {
    return (
      <section className={`${mobileOpen ? "flex" : "hidden md:flex"} h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white/30 dark:bg-slate-950/20`}>
        <EmptyState title="Choose a conversation" body="Search for people, open a seeded chat, or create a group to start messaging." />
      </section>
    );
  }

  const sendTyping = (value) => {
    setText(value);
    const socket = getSocket();
    socket.emit(value ? "typing" : "stop_typing", { conversationId: activeConversation._id });
  };

  const send = async (event) => {
    event.preventDefault();
    const outgoingFiles = audioFile ? [audioFile, ...files] : files;
    if (!text.trim() && outgoingFiles.length === 0) return;
    const uploaded = await messageApi.create({
      conversationId: activeConversation._id,
      text,
      files: outgoingFiles,
      type: audioFile ? "audio" : files[0]?.type?.startsWith("image/") ? "image" : files.length ? "file" : text.length <= 2 ? "emoji" : "text",
      replyTo: replyTo?._id
    });
    addMessage(uploaded);
    getSocket().emit("stop_typing", { conversationId: activeConversation._id });
    setText("");
    setFiles([]);
    setAudioFile(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
    setShowEmojiTray(false);
    setReplyTo(null);
  };

  const startRecording = async () => {
    setRecordingError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorderOptions = MediaRecorder.isTypeSupported("audio/webm") ? { mimeType: "audio/webm" } : undefined;
      const recorder = new MediaRecorder(stream, recorderOptions);
      streamRef.current = stream;
      recorderRef.current = recorder;
      chunksRef.current = [];
      discardRecordingRef.current = false;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setRecording(false);
        if (discardRecordingRef.current || chunksRef.current.length === 0) return;

        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: blob.type });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioFile(file);
        setAudioUrl(URL.createObjectURL(blob));
      };

      setRecordingSeconds(0);
      setRecording(true);
      recorder.start();
    } catch {
      setRecordingError("Microphone permission is required to record voice messages.");
    }
  };

  const stopRecording = () => {
    discardRecordingRef.current = false;
    recorderRef.current?.stop();
  };

  const cancelRecording = () => {
    discardRecordingRef.current = true;
    recorderRef.current?.stop();
    setRecording(false);
    setRecordingSeconds(0);
  };

  const clearAudio = () => {
    setAudioFile(null);
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl("");
  };

  const loadOlder = () => {
    if (list[0]) fetchMessages(activeConversation._id, list[0].createdAt);
  };

  return (
    <section className={`${mobileOpen ? "flex" : "hidden md:flex"} h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white/30 dark:bg-slate-950/20`}>
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-white/60 px-3 dark:border-white/10 sm:h-20 sm:px-4">
        <button className="icon-btn md:hidden" onClick={onBack} title="Back" aria-label="Back to conversations"><ArrowLeft size={20} /></button>
        <Avatar user={avatarUser} online={activeConversation.type === "private" && avatarUser?.isOnline} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-black text-slate-950 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeConversation.type === "group" ? `${activeConversation.members.length} members` : avatarUser?.isOnline ? "Online" : "Offline"}
          </p>
        </div>
        <button className="icon-btn" onClick={onDetails} title="Details" aria-label="Open conversation details"><MoreHorizontal size={20} /></button>
      </header>

      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-4 sm:py-5">
        <div className="mx-auto w-full max-w-4xl space-y-3 sm:space-y-4">
          {loadingMessages && Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className={`h-16 max-w-full ${index % 2 ? "ml-auto w-2/3" : "w-1/2"}`} />)}
          {list.length > 0 && <button className="mx-auto block min-h-11 rounded-full bg-white/70 px-4 py-2 text-xs font-bold text-slate-500 shadow-sm dark:bg-white/10 dark:text-slate-300 sm:min-h-0 sm:px-3 sm:py-1" onClick={loadOlder}>Load older messages</button>}
          <AnimatePresence initial={false}>
            {list.map((message, index) => {
              const prev = list[index - 1];
              const showDate = !prev || formatDate(prev.createdAt) !== formatDate(message.createdAt);
              return (
                <div key={message._id} className="space-y-3">
                  {showDate && <div className="text-center text-[11px] font-bold uppercase tracking-wide text-slate-400">{formatDate(message.createdAt)}</div>}
                  <MessageBubble message={message} onReply={setReplyTo} onPreview={onPreview} />
                </div>
              );
            })}
          </AnimatePresence>
          {typing[activeConversation._id] && <TypingDots />}
          {list.at(-1)?.seenBy?.some((seenUser) => seenUser._id !== user._id) && (
            <div className="flex justify-end">
              <Avatar user={list.at(-1).seenBy.find((seenUser) => seenUser._id !== user._id)} size="h-6 w-6" />
            </div>
          )}
        </div>
      </div>

      <form onSubmit={send} className="shrink-0 border-t border-white/60 p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] dark:border-white/10 sm:p-4">
        {replyTo && (
          <div className="mb-2 flex min-w-0 items-center justify-between gap-2 rounded-2xl bg-white/70 px-3 py-2 text-sm dark:bg-white/10">
            <span className="truncate text-slate-600 dark:text-slate-300">Replying to {replyTo.text || "attachment"}</span>
            <button type="button" className="icon-btn h-10 w-10 shrink-0 sm:h-8 sm:w-8" onClick={() => setReplyTo(null)} aria-label="Cancel reply"><X size={15} /></button>
          </div>
        )}
        {files.length > 0 && (
          <div className="mb-2 flex max-w-full flex-wrap gap-2 overflow-hidden">
            {files.map((file) => <span key={file.name} className="max-w-full truncate rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700 dark:bg-teal-500/10 dark:text-teal-200 sm:max-w-64">{file.name}</span>)}
          </div>
        )}
        {(recording || audioUrl || recordingError) && (
          <div className="mb-2 flex min-w-0 items-center gap-2 rounded-2xl bg-white/70 px-3 py-2 text-sm dark:bg-white/10">
            {recording ? (
              <>
                <span className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-rose-500" />
                <span className="min-w-0 flex-1 font-bold text-slate-700 dark:text-slate-200">
                  Recording {String(Math.floor(recordingSeconds / 60)).padStart(2, "0")}:{String(recordingSeconds % 60).padStart(2, "0")}
                </span>
                <button type="button" className="icon-btn h-10 w-10" onClick={stopRecording} aria-label="Stop recording"><Square size={15} /></button>
                <button type="button" className="icon-btn h-10 w-10" onClick={cancelRecording} aria-label="Cancel recording"><X size={15} /></button>
              </>
            ) : audioUrl ? (
              <>
                <audio src={audioUrl} controls className="min-w-0 flex-1" />
                <button type="button" className="icon-btn h-10 w-10" onClick={clearAudio} aria-label="Remove voice recording"><X size={15} /></button>
              </>
            ) : (
              <span className="min-w-0 flex-1 truncate text-rose-600 dark:text-rose-300">{recordingError}</span>
            )}
          </div>
        )}
        {showEmojiTray && (
          <div className="mb-2 grid max-h-32 grid-cols-8 gap-1 overflow-y-auto rounded-2xl bg-white/70 p-2 dark:bg-white/10 sm:flex sm:flex-wrap">
            {quickEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-xl transition hover:bg-white/80 dark:hover:bg-white/10"
                onClick={() => setText((value) => `${value}${emoji}`)}
                aria-label={`Add ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        <div className="flex min-w-0 items-center gap-1 rounded-3xl bg-white/80 p-1.5 shadow-sm dark:bg-white/10 sm:gap-2 sm:p-2">
          <label className="icon-btn cursor-pointer" title="Attach image" aria-label="Attach image">
            <Image size={20} />
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
          </label>
          <label className="icon-btn cursor-pointer" title="Attach file" aria-label="Attach file">
            <FilePlus2 size={20} />
            <input type="file" className="hidden" multiple onChange={(e) => setFiles(Array.from(e.target.files || []))} />
          </label>
          <button type="button" className={`icon-btn ${recording ? "bg-rose-500 text-white hover:bg-rose-500 hover:text-white" : ""}`} title="Record voice" aria-label="Record voice message" onClick={recording ? stopRecording : startRecording}><Mic size={20} /></button>
          <input className="min-w-0 flex-1 bg-transparent px-2 text-base outline-none dark:text-white sm:text-sm" placeholder="Write a message..." value={text} onChange={(e) => sendTyping(e.target.value)} />
          <button type="button" className="icon-btn" title="Emoji" aria-label="Open emoji picker" onClick={() => setShowEmojiTray((value) => !value)}><Smile size={20} /></button>
          <button className="btn-primary h-11 w-11 shrink-0 rounded-2xl p-0" title="Send" aria-label="Send message"><Send size={18} /></button>
        </div>
      </form>
    </section>
  );
};

export default ChatWindow;
