import { AnimatePresence, motion } from "framer-motion";
import { Image, Send, X } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "../../store/authStore";
import { useStoryStore } from "../../store/storyStore";

const colors = ["#14b8a6", "#0ea5e9", "#7c3aed", "#e11d48", "#f97316", "#111827"];

const CreateStoryModal = ({ open, onClose }) => {
  const user = useAuthStore((state) => state.user);
  const createStory = useStoryStore((state) => state.createStory);
  const [text, setText] = useState("");
  const [media, setMedia] = useState(null);
  const [background, setBackground] = useState(user.settings?.themeColor || "#14b8a6");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (!text.trim() && !media) return;
    setSaving(true);
    await createStory({ text, media, background });
    setSaving(false);
    setText("");
    setMedia(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex h-dvh items-center justify-center bg-slate-950/60 p-0 sm:p-4">
          <motion.form initial={{ y: 22, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 22, scale: 0.96 }} onSubmit={submit} className="glass flex h-full w-full max-w-lg flex-col overflow-hidden rounded-none p-4 sm:h-auto sm:max-h-[92dvh] sm:rounded-[2rem] sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">Create story</h2>
              <button type="button" className="icon-btn" onClick={onClose} aria-label="Close create story"><X size={18} /></button>
            </div>
            <div className="flex min-h-80 flex-1 items-center justify-center overflow-hidden rounded-3xl p-4 text-center text-white" style={{ background }}>
              {media ? (
                media.type.startsWith("video/") ? (
                  <video src={URL.createObjectURL(media)} className="max-h-[60dvh] max-w-full rounded-2xl object-contain" controls />
                ) : (
                  <img src={URL.createObjectURL(media)} alt="Story preview" className="max-h-[60dvh] max-w-full rounded-2xl object-contain" />
                )
              ) : (
                <textarea
                  className="h-full min-h-56 w-full resize-none bg-transparent text-center text-3xl font-black outline-none placeholder:text-white/70"
                  placeholder="What's happening?"
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  maxLength={280}
                />
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {colors.map((color) => (
                <button key={color} type="button" className="h-9 w-9 rounded-xl ring-white/60" style={{ backgroundColor: color, boxShadow: color === background ? "0 0 0 3px white" : "none" }} onClick={() => setBackground(color)} aria-label={`Use ${color}`} />
              ))}
              <label className="btn-ghost ml-auto cursor-pointer">
                <Image size={18} /> Media
                <input type="file" accept="image/*,video/*" className="hidden" onChange={(event) => setMedia(event.target.files?.[0] || null)} />
              </label>
            </div>
            {media && <button type="button" className="mt-2 text-left text-sm font-bold text-slate-500" onClick={() => setMedia(null)}>Remove media</button>}
            <button className="btn-primary mt-4 w-full" disabled={saving || (!text.trim() && !media)}><Send size={18} /> Share story</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateStoryModal;
