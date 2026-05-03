import { useEffect, useState } from "react";
import AppNav from "../components/layout/AppNav";
import ConversationList from "../components/conversation/ConversationList";
import ChatWindow from "../components/chat/ChatWindow";
import DetailsPanel from "../components/chat/DetailsPanel";
import CreateGroupModal from "../components/modals/CreateGroupModal";
import ImagePreviewModal from "../components/modals/ImagePreviewModal";
import { useSocketEvents } from "../hooks/useSocketEvents";
import { useChatStore } from "../store/chatStore";

export default function Chat() {
  const fetchConversations = useChatStore((state) => state.fetchConversations);
  const activeConversation = useChatStore((state) => state.activeConversation);
  const [groupOpen, setGroupOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  useSocketEvents();

  useEffect(() => {
    fetchConversations();
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
  }, [fetchConversations]);

  return (
    <main className="h-dvh overflow-hidden p-0 text-slate-950 dark:text-white md:p-3 xl:p-4">
      <div className="glass mx-auto flex h-full max-w-[1800px] flex-col overflow-hidden rounded-none md:flex-row md:rounded-[2rem]">
        <div className={`${activeConversation ? "hidden md:block" : "block"} shrink-0`}>
          <AppNav />
        </div>
        <div className={`${activeConversation ? "hidden md:block" : "block"} min-h-0 w-full flex-1 md:w-[20rem] md:max-w-[23rem] md:flex-none lg:w-[22rem] xl:w-[24rem]`}>
          <ConversationList onOpenGroup={() => setGroupOpen(true)} />
        </div>
        <ChatWindow mobileOpen={Boolean(activeConversation)} onBack={() => useChatStore.setState({ activeConversation: null })} onDetails={() => setDetailsOpen(true)} onPreview={setPreview} />
        <DetailsPanel open={detailsOpen} onClose={() => setDetailsOpen(false)} onPreview={setPreview} />
      </div>
      <CreateGroupModal open={groupOpen} onClose={() => setGroupOpen(false)} />
      <ImagePreviewModal file={preview} onClose={() => setPreview(null)} />
    </main>
  );
}
