import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { storyApi } from "../../api/storyApi";
import { useAuthStore } from "../../store/authStore";
import { useStoryStore } from "../../store/storyStore";
import { relativeTime } from "../../utils/format";
import Avatar from "../shared/Avatar";

const StoryViewer = () => {
  const user = useAuthStore((state) => state.user);
  const { groups, activeGroupIndex, activeStoryIndex, closeStory, nextStory, prevStory, removeStory } = useStoryStore();
  const group = activeGroupIndex !== null ? groups[activeGroupIndex] : null;
  const story = group?.stories?.[activeStoryIndex];

  useEffect(() => {
    if (story && story.author._id !== user._id) storyApi.view(story._id).catch(() => {});
  }, [story, user._id]);

  const remove = async () => {
    if (!story) return;
    await storyApi.remove(story._id);
    removeStory(story._id);
    closeStory();
  };

  return (
    <AnimatePresence>
      {story && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex h-dvh items-center justify-center bg-slate-950 p-0 text-white sm:p-4">
          <div className="relative flex h-full w-full max-w-md flex-col overflow-hidden bg-slate-900 sm:rounded-[2rem]">
            <div className="absolute left-0 right-0 top-0 z-10 space-y-3 bg-gradient-to-b from-black/70 to-transparent p-4">
              <div className="flex gap-1">
                {group.stories.map((item, index) => (
                  <span key={item._id} className={`h-1 flex-1 rounded-full ${index <= activeStoryIndex ? "bg-white" : "bg-white/35"}`} />
                ))}
              </div>
              <div className="flex items-center gap-3">
                <Avatar user={group.author} size="h-10 w-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black">{group.author._id === user._id ? "Your story" : group.author.name}</p>
                  <p className="text-xs text-white/70">{relativeTime(story.createdAt)}</p>
                </div>
                {story.author._id === user._id && <button className="icon-btn text-white hover:bg-white/10" onClick={remove} aria-label="Delete story"><Trash2 size={18} /></button>}
                <button className="icon-btn text-white hover:bg-white/10" onClick={closeStory} aria-label="Close story"><X size={18} /></button>
              </div>
            </div>

            <button className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/25" onClick={prevStory} aria-label="Previous story"><ChevronLeft /></button>
            <button className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/25" onClick={nextStory} aria-label="Next story"><ChevronRight /></button>

            <div className="flex h-full flex-1 items-center justify-center p-4 pt-24" style={{ background: story.background || "#020617" }}>
              {story.type === "image" ? (
                <img src={story.media.url} alt={story.text || "Story"} className="max-h-full max-w-full rounded-2xl object-contain" />
              ) : story.type === "video" ? (
                <video src={story.media.url} className="max-h-full max-w-full rounded-2xl object-contain" controls autoPlay />
              ) : (
                <p className="max-w-sm break-words text-center text-4xl font-black leading-tight">{story.text}</p>
              )}
            </div>
            {story.type !== "text" && story.text && <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 to-transparent p-5 text-center text-lg font-bold">{story.text}</div>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default StoryViewer;
