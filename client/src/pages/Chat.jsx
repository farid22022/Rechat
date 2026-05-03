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
    <main className="h-screen overflow-hidden p-0 text-slate-950 dark:text-white md:p-4">
      <div className="glass flex h-full overflow-hidden rounded-none md:rounded-[2rem]">
        <AppNav />
        <div className={`${activeConversation ? "hidden md:block" : "block"} h-full w-full md:w-[22rem] lg:w-[25rem]`}>
          <ConversationList onOpenGroup={() => setGroupOpen(true)} />
        </div>
        <ChatWindow mobileOpen={Boolean(activeConversation)} onBack={() => useChatStore.setState({ activeConversation: null })} onDetails={() => setDetailsOpen(true)} onPreview={setPreview} />
        <DetailsPanel open={detailsOpen} onClose={() => setDetailsOpen(false)} />
      </div>
      <CreateGroupModal open={groupOpen} onClose={() => setGroupOpen(false)} />
      <ImagePreviewModal file={preview} onClose={() => setPreview(null)} />
    </main>
  );
}
