import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Send, Trash2, Megaphone } from "lucide-react";
import api from "../../services/api";
import { Card, Button } from "../../components/ui/UI";

const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({ title: "", message: "" });

  const load = async () => {
    const { data } = await api.get("/admin/announcements");
    setAnnouncements(data.announcements);
  };

  useEffect(() => { load(); }, []);

  const send = async () => {
    if (!form.title.trim() || !form.message.trim()) return toast.error("Title and message required");
    await api.post("/admin/announcements", form);
    toast.success("Announcement sent to all users!");
    setForm({ title: "", message: "" });
    load();
  };

  const remove = async (id) => {
    await api.delete(`/admin/announcements/${id}`);
    toast.success("Announcement deleted");
    load();
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none";

  return (
    <div>
      <Card className="p-6 mb-6">
        <h3 className="font-bold mb-4 flex items-center gap-2"><Megaphone className="w-5 h-5 text-magenta-600" /> Broadcast Announcement</h3>
        <input className={inputCls + " mb-3"} placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <textarea className={inputCls + " mb-4"} rows={3} placeholder="Message to all users..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
        <Button onClick={send}><Send className="w-4 h-4" /> Send to All Users</Button>
      </Card>

      <div className="space-y-3">
        {announcements.map((a) => (
          <Card key={a._id} className="p-5 flex items-start justify-between">
            <div>
              <p className="font-bold">{a.title}</p>
              <p className="text-sm text-slate-500">{a.message}</p>
              <p className="text-xs text-slate-400 mt-1">{new Date(a.createdAt).toLocaleString()}</p>
            </div>
            <button onClick={() => remove(a._id)}><Trash2 className="w-4 h-4 text-slate-400 hover:text-magenta-500" /></button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminAnnouncements;
