import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Plus, Trash2 } from "lucide-react";
import api from "../../services/api";
import { Card, Button, Pill } from "../../components/ui/UI";

const AdminSkills = () => {
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [newSkill, setNewSkill] = useState({ skillName: "", category: "" });
  const [newCategory, setNewCategory] = useState({ name: "", color: "#7C3AED", icon: "✨" });

  const load = async () => {
    const [s, c] = await Promise.all([api.get("/skills"), api.get("/skills/categories")]);
    setSkills(s.data.skills);
    setCategories(c.data.categories);
  };

  useEffect(() => { load(); }, []);

  const addSkill = async () => {
    if (!newSkill.skillName.trim()) return;
    await api.post("/admin/skills", newSkill);
    toast.success("Skill added");
    setNewSkill({ skillName: "", category: "" });
    load();
  };

  const deleteSkill = async (id) => {
    await api.delete(`/admin/skills/${id}`);
    toast.success("Skill deleted");
    load();
  };

  const addCategory = async () => {
    if (!newCategory.name.trim()) return;
    await api.post("/admin/categories", newCategory);
    toast.success("Category added");
    setNewCategory({ name: "", color: "#7C3AED", icon: "✨" });
    load();
  };

  const deleteCategory = async (id) => {
    await api.delete(`/admin/categories/${id}`);
    toast.success("Category deleted");
    load();
  };

  const inputCls = "px-4 py-2.5 rounded-xl border-2 border-violet-100 focus:border-violet-400 outline-none text-sm";

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card className="p-6">
        <h3 className="font-bold mb-4">Categories</h3>
        <div className="flex gap-2 mb-4 flex-wrap">
          <input className={inputCls} placeholder="Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} />
          <input className={inputCls + " w-16"} placeholder="Icon" value={newCategory.icon} onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })} />
          <input type="color" className="w-11 h-11 rounded-xl border-2 border-violet-100" value={newCategory.color} onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })} />
          <Button size="sm" onClick={addCategory}><Plus className="w-4 h-4" /></Button>
        </div>
        <div className="space-y-2">
          {categories.map((c) => (
            <div key={c._id} className="flex items-center justify-between p-3 bg-violet-50 rounded-xl">
              <span className="font-semibold text-sm flex items-center gap-2"><span>{c.icon}</span>{c.name}</span>
              <button onClick={() => deleteCategory(c._id)}><Trash2 className="w-4 h-4 text-slate-400 hover:text-magenta-500" /></button>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold mb-4">Skills</h3>
        <div className="flex gap-2 mb-4 flex-wrap">
          <input className={inputCls + " flex-1"} placeholder="Skill name" value={newSkill.skillName} onChange={(e) => setNewSkill({ ...newSkill, skillName: e.target.value })} />
          <select className={inputCls} value={newSkill.category} onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}>
            <option value="">Category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <Button size="sm" onClick={addSkill}><Plus className="w-4 h-4" /></Button>
        </div>
        <div className="flex flex-wrap gap-2 max-h-96 overflow-y-auto scrollbar-thin">
          {skills.map((s) => (
            <Pill key={s._id} color="violet" className="flex items-center gap-1.5">
              {s.skillName}
              <button onClick={() => deleteSkill(s._id)}><Trash2 className="w-3 h-3" /></button>
            </Pill>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AdminSkills;
