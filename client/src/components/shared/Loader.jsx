const Loader = ({ label = "Loading" }) => (
  <div className="flex min-h-dvh overflow-x-hidden p-4 items-center justify-center text-slate-700 dark:text-slate-100 sm:p-6">
    <div className="glass flex max-w-full items-center gap-3 rounded-3xl px-5 py-4">
      <span className="h-3 w-3 animate-ping rounded-full bg-teal-500" />
      <span className="truncate text-sm font-semibold">{label}</span>
    </div>
  </div>
);

export default Loader;
