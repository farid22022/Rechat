import { MessageCircle } from "lucide-react";

const EmptyState = ({ title, body }) => (
  <div className="flex h-full min-w-0 flex-col items-center justify-center px-4 py-8 text-center text-slate-500 dark:text-slate-400 sm:px-6">
    <div className="mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-3xl bg-teal-500/10 text-teal-500 sm:h-16 sm:w-16">
      <MessageCircle size={28} />
    </div>
    <h2 className="max-w-full break-words text-lg font-bold text-slate-900 dark:text-white">{title}</h2>
    <p className="mt-2 max-w-sm break-words text-sm leading-6">{body}</p>
  </div>
);

export default EmptyState;
