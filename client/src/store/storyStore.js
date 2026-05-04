import { create } from "zustand";
import { storyApi } from "../api/storyApi";

export const useStoryStore = create((set) => ({
  groups: [],
  loading: false,
  activeGroupIndex: null,
  activeStoryIndex: 0,
  fetchStories: async () => {
    set({ loading: true });
    try {
      const groups = await storyApi.list();
      set({ groups, loading: false });
    } catch {
      set({ loading: false });
    }
  },
  createStory: async (payload) => {
    const story = await storyApi.create(payload);
    set((state) => {
      const authorId = story.author._id;
      const groups = [...state.groups];
      const existing = groups.find((group) => group.author._id === authorId);
      if (existing) existing.stories = [...existing.stories, story];
      else groups.unshift({ author: story.author, stories: [story] });
      return { groups };
    });
    return story;
  },
  receiveStory: (story) =>
    set((state) => {
      const groups = [...state.groups];
      const existing = groups.find((group) => group.author._id === story.author._id);
      if (existing) {
        if (!existing.stories.some((item) => item._id === story._id)) existing.stories = [...existing.stories, story];
      } else {
        groups.push({ author: story.author, stories: [story] });
      }
      return { groups };
    }),
  removeStory: (storyId) =>
    set((state) => ({
      groups: state.groups
        .map((group) => ({ ...group, stories: group.stories.filter((story) => story._id !== storyId) }))
        .filter((group) => group.stories.length > 0)
    })),
  openStory: (groupIndex, storyIndex = 0) => set({ activeGroupIndex: groupIndex, activeStoryIndex: storyIndex }),
  closeStory: () => set({ activeGroupIndex: null, activeStoryIndex: 0 }),
  nextStory: () =>
    set((state) => {
      const group = state.groups[state.activeGroupIndex];
      if (!group) return { activeGroupIndex: null, activeStoryIndex: 0 };
      if (state.activeStoryIndex < group.stories.length - 1) return { activeStoryIndex: state.activeStoryIndex + 1 };
      if (state.activeGroupIndex < state.groups.length - 1) return { activeGroupIndex: state.activeGroupIndex + 1, activeStoryIndex: 0 };
      return { activeGroupIndex: null, activeStoryIndex: 0 };
    }),
  prevStory: () =>
    set((state) => {
      if (state.activeStoryIndex > 0) return { activeStoryIndex: state.activeStoryIndex - 1 };
      if (state.activeGroupIndex > 0) {
        const previousGroup = state.groups[state.activeGroupIndex - 1];
        return { activeGroupIndex: state.activeGroupIndex - 1, activeStoryIndex: Math.max(0, previousGroup.stories.length - 1) };
      }
      return state;
    })
}));
