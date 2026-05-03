import { LogOut, MessageCircle, Settings, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";
import Avatar from "../shared/Avatar";
import { useAuthStore } from "../../store/authStore";

const linkClass = ({ isActive }) => `icon-btn ${isActive ? "bg-teal-500 text-white hover:bg-teal-500 hover:text-white" : ""}`;

const AppNav = () => {
  const { user, logout } = useAuthStore();
  return (
    <nav className="flex h-16 items-center justify-between border-b border-white/60 px-4 dark:border-white/10 md:h-full md:w-20 md:flex-col md:border-b-0 md:border-r md:py-5">
      <Avatar user={user} size="h-11 w-11" online />
      <div className="flex gap-2 md:flex-col">
        <NavLink className={linkClass} to="/chat" title="Chats"><MessageCircle size={20} /></NavLink>
        <NavLink className={linkClass} to="/profile" title="Profile"><UserRound size={20} /></NavLink>
        <NavLink className={linkClass} to="/settings" title="Settings"><Settings size={20} /></NavLink>
      </div>
      <button className="icon-btn" onClick={logout} title="Logout"><LogOut size={20} /></button>
    </nav>
  );
};

export default AppNav;
