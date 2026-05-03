import {
  Bell,
  Download,
  Eye,
  Globe2,
  Keyboard,
  Languages,
  LogOut,
  MessageSquare,
  Moon,
  Palette,
  Save,
  ShieldCheck,
  Sparkles,
  Sun,
  Type
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppNav from "../components/layout/AppNav";
import { removeRegisteredPushToken, requestAndRegisterPushToken } from "../services/pushNotifications";
import { useAuthStore } from "../store/authStore";
import { applyClientTheme } from "../utils/theme";

const colors = ["#14b8a6", "#0ea5e9", "#f97316", "#e11d48", "#7c3aed"];
const languages = ["English", "Bangla", "Hindi", "Spanish", "Arabic"];
const wallpapers = ["soft", "crisp", "midnight", "mint", "rose"];

const ToggleCard = ({ icon: Icon, title, value, onClick }) => (
  <button className="flex min-w-0 items-center justify-between gap-3 rounded-3xl bg-white/65 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:bg-white dark:bg-white/5 dark:hover:bg-white/10 sm:p-5" onClick={onClick}>
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-200"><Icon size={19} /></span>
      <span className="min-w-0">
        <span className="block truncate font-black">{title}</span>
        <span className="text-sm text-slate-500 dark:text-slate-400">{value ? "Enabled" : "Disabled"}</span>
      </span>
    </span>
    <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${value ? "bg-teal-500" : "bg-slate-300 dark:bg-slate-700"}`}>
      <span className={`h-5 w-5 rounded-full bg-white transition ${value ? "translate-x-5" : ""}`} />
    </span>
  </button>
);

export default function Settings() {
  const { user, updateProfile, logout } = useAuthStore();
  const [settings, setSettings] = useState(user.settings || {});
  const [status, setStatus] = useState("");

  useEffect(() => {
    applyClientTheme(settings);
  }, [settings]);

  useEffect(() => {
    setSettings(user.settings || {});
  }, [user.settings]);

  const toggle = (key) => setSettings((value) => ({ ...value, [key]: !value[key] }));
  const toggleNotifications = async () => {
    const nextEnabled = !settings.notifications;
    setSettings((value) => ({ ...value, notifications: nextEnabled }));
    if (nextEnabled) {
      const token = await requestAndRegisterPushToken().catch(() => null);
      if (!token) setStatus("Push notifications need a Firebase VAPID key and browser permission.");
    } else {
      await removeRegisteredPushToken();
    }
  };
  const setOption = (key, value) => setSettings((current) => ({ ...current, [key]: value }));
  const save = async () => {
    await updateProfile({ settings });
    setStatus("Settings saved");
  };

  return (
    <main className="min-h-dvh overflow-x-hidden p-0 text-slate-950 dark:text-white md:p-3 xl:p-4">
      <div className="glass min-h-dvh overflow-hidden rounded-none md:flex md:min-h-[calc(100dvh-1.5rem)] md:rounded-[2rem] xl:min-h-[calc(100dvh-2rem)]">
        <AppNav />
        <section className="mx-auto min-w-0 w-full max-w-5xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 md:p-10">
          <Link to="/chat" className="text-sm font-bold text-teal-600 dark:text-teal-300">Back to chats</Link>
          <div className="mt-8">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500"><ShieldCheck size={16} /> Settings</p>
            <h1 className="mt-2 break-words text-3xl font-black sm:text-4xl">Control your chat experience</h1>
          </div>
          {status && <div className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">{status}</div>}
          <div className="mt-8 grid gap-3 sm:grid-cols-2 md:gap-4">
            <button className="flex min-w-0 items-center justify-between gap-3 rounded-3xl bg-white/65 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:bg-white dark:bg-white/5 dark:hover:bg-white/10 sm:p-5" onClick={() => setOption("theme", settings.theme === "dark" ? "light" : "dark")}>
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-200">{settings.theme === "dark" ? <Moon size={19} /> : <Sun size={19} />}</span>
                <span className="min-w-0"><span className="block truncate font-black">Appearance</span><span className="text-sm text-slate-500 dark:text-slate-400">{settings.theme === "dark" ? "Dark mode" : "Light mode"}</span></span>
              </span>
            </button>
            <ToggleCard icon={Bell} title="Push notifications" value={settings.notifications} onClick={toggleNotifications} />
            <ToggleCard icon={MessageSquare} title="Message previews" value={settings.messagePreview} onClick={() => toggle("messagePreview")} />
            <ToggleCard icon={Sparkles} title="Sound effects" value={settings.sound} onClick={() => toggle("sound")} />
            <ToggleCard icon={Eye} title="Online status" value={settings.showOnlineStatus} onClick={() => toggle("showOnlineStatus")} />
            <ToggleCard icon={ShieldCheck} title="Read receipts" value={settings.readReceipts} onClick={() => toggle("readReceipts")} />
            <ToggleCard icon={Globe2} title="Profile discoverable" value={settings.profileDiscoverable} onClick={() => toggle("profileDiscoverable")} />
            <ToggleCard icon={Download} title="Auto-download media" value={settings.autoDownloadMedia} onClick={() => toggle("autoDownloadMedia")} />
            <ToggleCard icon={Keyboard} title="Enter to send" value={settings.enterToSend} onClick={() => toggle("enterToSend")} />
            <ToggleCard icon={MessageSquare} title="Message requests" value={settings.messageRequests} onClick={() => toggle("messageRequests")} />
          </div>
          <div className="mt-6 rounded-3xl bg-white/65 p-4 shadow-sm dark:bg-white/5 sm:p-5">
            <h2 className="mb-4 flex items-center gap-2 font-black"><Palette size={18} /> Theme color</h2>
            <div className="flex flex-wrap gap-3">
              {colors.map((color) => (
                <button
                  key={color}
                  className="h-11 w-11 rounded-2xl ring-offset-2 transition hover:scale-105"
                  style={{ backgroundColor: color, boxShadow: settings.themeColor === color ? `0 0 0 4px ${color}44` : "none" }}
                  onClick={() => setOption("themeColor", color)}
                  title={color}
                  aria-label={`Use theme color ${color}`}
                />
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <label className="min-w-0 rounded-3xl bg-white/65 p-4 shadow-sm dark:bg-white/5 sm:p-5">
              <span className="mb-3 flex items-center gap-2 font-black"><Languages size={18} /> Language</span>
              <select className="input" value={settings.language || "English"} onChange={(e) => setOption("language", e.target.value)}>
                {languages.map((language) => <option key={language}>{language}</option>)}
              </select>
            </label>
            <label className="min-w-0 rounded-3xl bg-white/65 p-4 shadow-sm dark:bg-white/5 sm:p-5">
              <span className="mb-3 flex items-center gap-2 font-black"><Type size={18} /> Text size</span>
              <select className="input" value={settings.fontScale || "medium"} onChange={(e) => setOption("fontScale", e.target.value)}>
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </label>
            <label className="min-w-0 rounded-3xl bg-white/65 p-4 shadow-sm dark:bg-white/5 sm:p-5">
              <span className="mb-3 flex items-center gap-2 font-black"><Palette size={18} /> Wallpaper</span>
              <select className="input capitalize" value={settings.chatWallpaper || "soft"} onChange={(e) => setOption("chatWallpaper", e.target.value)}>
                {wallpapers.map((wallpaper) => <option key={wallpaper} value={wallpaper}>{wallpaper}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button className="btn-primary w-full sm:w-fit" onClick={save}><Save size={18} /> Save settings</button>
            <button className="btn-ghost w-full text-rose-600 dark:text-rose-300 sm:w-fit" onClick={logout}><LogOut size={18} /> Logout</button>
          </div>
        </section>
      </div>
    </main>
  );
}
