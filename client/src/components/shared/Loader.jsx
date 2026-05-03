const Loader = ({ label = "Loading" }) => (
  <div className="flex min-h-screen items-center justify-center p-6 text-slate-700 dark:text-slate-100">
    <div className="glass flex items-center gap-3 rounded-3xl px-5 py-4">
      <span className="h-3 w-3 animate-ping rounded-full bg-teal-500" />
      <span className="text-sm font-semibold">{label}</span>
    </div>
  </div>
);

export default Loader;
