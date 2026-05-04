import { Plus } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { useStoryStore } from "../../store/storyStore";
import Avatar from "../shared/Avatar";

const StoryRail = ({ onCreate }) => {
  const user = useAuthStore((state) => state.user);
  const { groups, openStory } = useStoryStore();

  return (
    <div className="border-y border-white/50 px-3 py-3 dark:border-white/10 sm:px-4">
      <div className="flex gap-3 overflow-x-auto pb-1">
        <button type="button" onClick={onCreate} className="flex w-16 shrink-0 flex-col items-center gap-2 text-center">
          <span className="relative">
            <Avatar user={user} size="h-14 w-14" />
            <span className="theme-accent-bg absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-xl text-white ring-2 ring-white dark:ring-slate-950">
              <Plus size={14} />
            </span>
          </span>
          <span className="w-full truncate text-[11px] font-bold text-slate-600 dark:text-slate-300">Your story</span>
        </button>
        {groups.map((group, index) => (
          <button key={group.author._id} type="button" onClick={() => openStory(index)} className="flex w-16 shrink-0 flex-col items-center gap-2 text-center">
            <span className="rounded-[1.35rem] p-[2px]" style={{ background: "linear-gradient(135deg, var(--theme-color), #f43f5e)" }}>
              <Avatar user={group.author} size="h-14 w-14" />
            </span>
            <span className="w-full truncate text-[11px] font-bold text-slate-600 dark:text-slate-300">{group.author._id === user._id ? "You" : group.author.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default StoryRail;
