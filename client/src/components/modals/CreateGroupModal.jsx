import { AnimatePresence, motion } from "framer-motion";
import { Search, Users, X } from "lucide-react";
import { useState } from "react";
import { conversationApi } from "../../api/conversationApi";
import { userApi } from "../../api/userApi";
import { useChatStore } from "../../store/chatStore";
import Avatar from "../shared/Avatar";

const CreateGroupModal = ({ open, onClose }) => {
  const { upsertConversation, selectConversation } = useChatStore();
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState([]);

  const search = async (value) => {
    setQuery(value);
    if (value.trim().length < 2) return setUsers([]);
    setUsers(await userApi.search(value));
  };

  const toggle = (user) => {
    setSelected((items) => (items.some((item) => item._id === user._id) ? items.filter((item) => item._id !== user._id) : [...items, user]));
  };

  const submit = async (event) => {
    event.preventDefault();
    const conversation = await conversationApi.group({ name, memberIds: selected.map((item) => item._id) });
    upsertConversation(conversation);
    selectConversation(conversation);
    setName("");
    setSelected([]);
    setQuery("");
    setUsers([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4">
          <motion.form onSubmit={submit} initial={{ y: 20, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.96 }} className="glass w-full max-w-lg rounded-[2rem] p-5">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-black text-slate-950 dark:text-white"><Users /> Create group</h2>
              <button type="button" className="icon-btn" onClick={onClose}><X size={18} /></button>
            </div>
            <input className="input" placeholder="Group name" value={name} onChange={(e) => setName(e.target.value)} required />
            <label className="relative mt-3 block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input className="input pl-10" placeholder="Find people to add" value={query} onChange={(e) => search(e.target.value)} />
            </label>
            {selected.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selected.map((item) => <button type="button" key={item._id} onClick={() => toggle(item)} className="rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800 dark:bg-teal-500/15 dark:text-teal-100">{item.name} ×</button>)}
              </div>
            )}
            <div className="mt-3 max-h-64 overflow-y-auto rounded-3xl bg-white/50 p-2 dark:bg-white/5">
              {users.map((item) => (
                <button type="button" key={item._id} onClick={() => toggle(item)} className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-white/80 dark:hover:bg-white/10">
                  <Avatar user={item} online={item.isOnline} />
                  <span className="flex-1">
                    <span className="block text-sm font-bold text-slate-900 dark:text-white">{item.name}</span>
                    <span className="text-xs text-slate-500">@{item.username}</span>
                  </span>
                  {selected.some((selectedUser) => selectedUser._id === item._id) && <span className="rounded-full bg-teal-500 px-2 py-1 text-xs font-bold text-white">Added</span>}
                </button>
              ))}
              {query.length > 1 && users.length === 0 && <p className="p-4 text-center text-sm text-slate-500">No matching people yet.</p>}
            </div>
            <button className="btn-primary mt-5 w-full" disabled={selected.length < 2}>Create group</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CreateGroupModal;
