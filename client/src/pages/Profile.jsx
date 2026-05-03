import { Camera, Save, UserRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import AppNav from "../components/layout/AppNav";
import Avatar from "../components/shared/Avatar";
import { useAuthStore } from "../store/authStore";

export default function Profile() {
  const { user, updateProfile, updateAvatar } = useAuthStore();
  const [form, setForm] = useState({ name: user.name, username: user.username, bio: user.bio || "", password: "" });
  const [status, setStatus] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    await updateProfile({ ...form, password: form.password || undefined });
    setStatus("Profile updated");
  };

  const avatar = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    await updateAvatar(file);
    setStatus("Avatar updated");
  };

  return (
    <main className="min-h-dvh overflow-x-hidden p-0 text-slate-950 dark:text-white md:p-3 xl:p-4">
      <div className="glass min-h-dvh overflow-hidden rounded-none md:flex md:min-h-[calc(100dvh-1.5rem)] md:rounded-[2rem] xl:min-h-[calc(100dvh-2rem)]">
        <AppNav />
        <section className="mx-auto min-w-0 w-full max-w-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:p-6 md:p-10">
          <Link to="/chat" className="text-sm font-bold text-teal-600 dark:text-teal-300">Back to chats</Link>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end">
            <div className="relative w-fit">
              <Avatar user={user} size="h-32 w-32" online />
              <label className="absolute bottom-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-teal-500 text-white shadow-lg" title="Upload avatar">
                <Camera size={19} />
                <input type="file" accept="image/*" className="hidden" onChange={avatar} />
              </label>
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500"><UserRound size={16} /> Profile</p>
              <h1 className="mt-2 break-words text-3xl font-black sm:text-4xl">{user.name}</h1>
              <p className="mt-2 truncate text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-8 grid gap-4">
            {status && <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">{status}</div>}
            <label>
              <span className="mb-2 block text-sm font-bold">Name</span>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold">Username</span>
              <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold">Bio</span>
              <textarea className="input min-h-28 resize-none" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold">New password</span>
              <input className="input" type="password" minLength={6} placeholder="Leave blank to keep current password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </label>
            <button className="btn-primary w-full sm:w-fit"><Save size={18} /> Save profile</button>
          </form>
        </section>
      </div>
    </main>
  );
}
