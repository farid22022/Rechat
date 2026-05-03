import { motion } from "framer-motion";
import { MessageSquareText } from "lucide-react";

const AuthShell = ({ title, subtitle, children }) => (
  <main className="flex min-h-screen items-center justify-center p-4 text-slate-950 dark:text-white">
    <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/70 bg-white/65 shadow-soft backdrop-blur-2xl dark:border-white/10 dark:bg-slate-950/70 lg:grid-cols-[1fr_0.85fr]">
      <section className="hidden min-h-[680px] flex-col justify-between bg-slate-950 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-400 text-slate-950">
            <MessageSquareText />
          </span>
          <span className="text-xl font-black">Pulse Chat</span>
        </div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-200">Realtime social messaging</p>
          <h1 className="mt-5 text-6xl font-black leading-[0.95]">Fast chats, calm spaces, clean teamwork.</h1>
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Search people, start private or group conversations, share files, react, edit, and keep the room moving in real time.
          </p>
        </motion.div>
        <div className="grid grid-cols-3 gap-3 text-sm text-slate-300">
          {["Encrypted token auth", "Live presence", "Original UI"].map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-white/5 p-4">{item}</div>
          ))}
        </div>
      </section>
      <section className="p-6 sm:p-10">
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-500 text-white">
            <MessageSquareText />
          </span>
          <span className="text-xl font-black">Pulse Chat</span>
        </div>
        <h2 className="text-3xl font-black">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{subtitle}</p>
        {children}
      </section>
    </div>
  </main>
);

export default AuthShell;
