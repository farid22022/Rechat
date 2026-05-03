import { AtSign, Chrome, Mail, Lock, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../components/auth/AuthShell";
import { useAuthStore } from "../store/authStore";

export default function Register() {
  const navigate = useNavigate();
  const { register, loginWithGoogle, loading, error } = useAuthStore();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });

  const submit = async (event) => {
    event.preventDefault();
    await register(form);
    navigate("/chat");
  };

  const google = async () => {
    await loginWithGoogle();
    navigate("/chat");
  };

  return (
    <AuthShell title="Create your space" subtitle="Register with Google or create an email-password account.">
      <form onSubmit={submit} className="mt-8 space-y-4">
        {error && <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">{error}</div>}
        <button type="button" className="btn-ghost w-full border border-slate-200 dark:border-white/10" onClick={google} disabled={loading}>
          <Chrome size={18} /> Continue with Google
        </button>
        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wide text-slate-400">
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
          Email
          <span className="h-px flex-1 bg-slate-200 dark:bg-white/10" />
        </div>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><AtSign size={16} /> Name</span>
          <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><AtSign size={16} /> Username</span>
          <input className="input" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><Mail size={16} /> Email</span>
          <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label className="block">
          <span className="mb-2 flex items-center gap-2 text-sm font-semibold"><Lock size={16} /> Password</span>
          <input className="input" type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        <button className="btn-primary w-full" disabled={loading}><UserPlus size={18} /> Create account</button>
      </form>
      <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">
        Already have an account? <Link className="font-bold text-teal-600 dark:text-teal-300" to="/login">Sign in</Link>
      </p>
    </AuthShell>
  );
}
