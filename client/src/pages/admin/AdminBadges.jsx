import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import api from "../../services/api";
import { Card, Button } from "../../components/ui/UI";

const AdminBadges = () => {
  const [badges, setBadges] = useState([]);
  const [form, setForm] = useState({ badgeName: "", description: "", icon: "🏆", criteria: "" });

  const load = async () => {
    const { data } = await api.get("/dashboard/badges");
    setBadges(data.badges);
  };

  useEffect(() => { load(); }, []);

  const addBadge = async () => {
    if (!form.badgeName.trim()) return;
    await api.post("/admin/badges", form);
    toast.success("Badge created");
    setForm({ badgeName: "", description: "", icon: "🏆", criteria: "" });
    load();
  };

  const removeBadge = async (id) => {
    await api.delete(`/admin/badges/${id}`);
    toast.success("Badge deleted");
    load();
  };

  const inputCls = "px-4 py-2.5 rounded-xl border-2 border-violet-100 focus:border-violet-400 outline-none text-sm";

  return (
    <div>
      <Card className="p-6 mb-6">
        <h3 className="font-bold mb-4">Create a Badge</h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <input className={inputCls + " w-16"} placeholder="🏆" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <input className={inputCls} placeholder="Badge name" value={form.badgeName} onChange={(e) => setForm({ ...form, badgeName: e.target.value })} />
          <input className={inputCls} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className={inputCls} placeholder="Criteria" value={form.criteria} onChange={(e) => setForm({ ...form, criteria: e.target.value })} />
          <Button onClick={addBadge}><Plus className="w-4 h-4" /> Add</Button>
        </div>
      </Card>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {badges.map((b) => (
          <Card key={b._id} className="p-5 text-center relative">
            <button onClick={() => removeBadge(b._id)} className="absolute top-3 right-3 text-slate-300 hover:text-magenta-500"><Trash2 className="w-4 h-4" /></button>
            <p className="text-4xl mb-2">{b.icon}</p>
            <p className="font-bold text-sm mb-1">{b.badgeName}</p>
            <p className="text-xs text-slate-400">{b.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminBadges;
