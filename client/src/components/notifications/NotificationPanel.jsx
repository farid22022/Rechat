import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCheck, MessageCircle, Trash2, X } from "lucide-react";
import { useChatStore } from "../../store/chatStore";
import { useNotificationStore } from "../../store/notificationStore";
import { relativeTime } from "../../utils/format";
import Avatar from "../shared/Avatar";

const NotificationPanel = ({ open, onClose }) => {
  const { notifications, unreadCount, markAllRead, markRead, clearNotification } = useNotificationStore();
  const conversations = useChatStore((state) => state.conversations);
  const selectConversation = useChatStore((state) => state.selectConversation);

  const openNotification = async (notification) => {
    if (!notification.readAt) await markRead(notification._id);
    if (notification.conversation?._id) {
      const conversation = conversations.find((item) => item._id === notification.conversation._id);
      if (conversation) await selectConversation(conversation);
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-slate-950/40 p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: 32, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 32, opacity: 0 }}
            className="ml-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl dark:bg-slate-950 sm:rounded-[2rem]"
            onClick={(event) => event.stopPropagation()}
          >
            <header className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-white/10">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-black text-slate-950 dark:text-white"><Bell size={18} /> Notifications</h2>
                <p className="text-xs text-slate-500">{unreadCount} unread</p>
              </div>
              <div className="flex gap-2">
                <button className="icon-btn" onClick={markAllRead} title="Mark all read" aria-label="Mark all notifications read"><CheckCheck size={18} /></button>
                <button className="icon-btn" onClick={onClose} title="Close" aria-label="Close notifications"><X size={18} /></button>
              </div>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto p-3">
              {notifications.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center text-slate-500">
                  <Bell className="mb-3 theme-accent-text" size={34} />
                  <p className="font-bold text-slate-900 dark:text-white">No notifications yet</p>
                </div>
              )}
              {notifications.map((notification) => (
                <div key={notification._id} className={`mb-2 flex min-w-0 gap-3 rounded-3xl p-3 ${notification.readAt ? "bg-white/55 dark:bg-white/5" : "bg-teal-50 dark:bg-white/10"}`}>
                  <Avatar user={notification.sender} size="h-11 w-11" />
                  <button className="min-w-0 flex-1 text-left" onClick={() => openNotification(notification)}>
                    <span className="flex items-center gap-2 text-sm font-black text-slate-950 dark:text-white">
                      {notification.type === "message" && <MessageCircle size={14} />}
                      <span className="truncate">{notification.title}</span>
                    </span>
                    <span className="mt-1 block line-clamp-2 text-sm text-slate-600 dark:text-slate-300">{notification.body}</span>
                    <span className="mt-1 block text-[11px] font-bold uppercase tracking-wide text-slate-400">{relativeTime(notification.createdAt)}</span>
                  </button>
                  <button className="icon-btn h-10 w-10" onClick={() => clearNotification(notification._id)} title="Delete notification" aria-label="Delete notification"><Trash2 size={15} /></button>
                </div>
              ))}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPanel;
