import { initials } from "../../utils/format";

const Avatar = ({ user, size = "h-11 w-11", online = false }) => (
  <div className={`relative ${size} shrink-0 overflow-hidden rounded-2xl bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-100`}>
    {user?.avatar ? (
      <img src={user.avatar} alt={user.name || "Avatar"} className="h-full w-full object-cover" />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-sm font-bold">{initials(user?.name)}</div>
    )}
    {online && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-400 dark:border-slate-950" />}
  </div>
);

export default Avatar;
