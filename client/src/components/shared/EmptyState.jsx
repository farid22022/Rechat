import { MessageCircle } from "lucide-react";

const EmptyState = ({ title, body }) => (
  <div className="flex h-full flex-col items-center justify-center px-6 text-center text-slate-500 dark:text-slate-400">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-teal-500/10 text-teal-500">
      <MessageCircle size={30} />
    </div>
    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-2 max-w-sm text-sm leading-6">{body}</p>
  </div>
);

export default EmptyState;
