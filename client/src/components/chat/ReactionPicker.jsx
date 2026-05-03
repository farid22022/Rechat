import { motion } from "framer-motion";

const reactions = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

const ReactionPicker = ({ onPick }) => (
  <motion.div
    initial={{ opacity: 0, y: 8, scale: 0.96 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    className="absolute bottom-full left-0 z-20 mb-2 flex max-w-[calc(100vw-2rem)] overflow-x-auto rounded-2xl border border-white/70 bg-white p-1 shadow-soft dark:border-white/10 dark:bg-slate-900"
  >
    {reactions.map((emoji) => (
      <button
        key={emoji}
        type="button"
        onClick={() => onPick(emoji)}
        className="h-11 w-11 shrink-0 rounded-xl text-lg transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-400 dark:hover:bg-white/10 sm:h-9 sm:w-9"
      >
        {emoji}
      </button>
    ))}
  </motion.div>
);

export default ReactionPicker;
