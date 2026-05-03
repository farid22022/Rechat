import { motion } from "framer-motion";

const reactions = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

const ReactionPicker = ({ onPick }) => (
  <motion.div initial={{ opacity: 0, y: 8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="absolute bottom-full mb-2 flex rounded-2xl border border-white/70 bg-white p-1 shadow-soft dark:border-white/10 dark:bg-slate-900">
    {reactions.map((emoji) => (
      <button key={emoji} type="button" onClick={() => onPick(emoji)} className="h-9 w-9 rounded-xl text-lg transition hover:bg-slate-100 dark:hover:bg-white/10">
        {emoji}
      </button>
    ))}
  </motion.div>
);

export default ReactionPicker;
