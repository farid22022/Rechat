import { Bell, LogOut, MessageCircle, Settings, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import Avatar from "../shared/Avatar";
import { useAuthStore } from "../../store/authStore";
import { useNotificationStore } from "../../store/notificationStore";
import NotificationPanel from "../notifications/NotificationPanel";

const linkClass = ({ isActive }) => `icon-btn ${isActive ? "theme-accent-bg text-white hover:text-white" : ""}`;

const AppNav = () => {
  const { user, logout } = useAuthStore();
  const { unreadCount, fetchNotifications } = useNotificationStore();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  return (
    <>
      <nav className="flex h-16 shrink-0 items-center justify-between border-b border-white/60 px-3 dark:border-white/10 sm:px-4 md:h-full md:w-20 md:flex-col md:border-b-0 md:border-r md:py-5">
        <Avatar user={user} size="h-11 w-11" online />
        <div className="flex gap-2 md:flex-col">
          <NavLink className={linkClass} to="/chat" title="Chats" aria-label="Chats"><MessageCircle size={20} /></NavLink>
          <button className="icon-btn relative" onClick={() => setNotificationsOpen(true)} title="Notifications" aria-label="Notifications">
            <Bell size={20} />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white">{Math.min(unreadCount, 99)}</span>}
          </button>
          <NavLink className={linkClass} to="/profile" title="Profile" aria-label="Profile"><UserRound size={20} /></NavLink>
          <NavLink className={linkClass} to="/settings" title="Settings" aria-label="Settings"><Settings size={20} /></NavLink>
        </div>
        <button className="icon-btn" onClick={logout} title="Logout" aria-label="Logout"><LogOut size={20} /></button>
      </nav>
      <NotificationPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
    </>
  );
};

export default AppNav;
