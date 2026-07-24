import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Plus, X, Award, Star, Trash2, BookOpen } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Pill } from "../components/ui/UI";

const levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
const priorities = ["Low", "Medium", "High"];

const MySkills = () => {
  const { user, refreshMe } = useAuth();
  const [tab, setTab] = useState("teach");
  const [allSkills, setAllSkills] = useState([]);
  const [myTeach, setMyTeach] = useState([]);
  const [myLearn, setMyLearn] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newSkillName, setNewSkillName] = useState("");
  const [form, setForm] = useState({ skillId: "", level: "Beginner", experience: "", certificate: "No", priority: "Medium" });

  const loadSkills = async () => {
    const { data } = await api.get("/skills");
    setAllSkills(data.skills);
  };

  const loadMe = async () => {
    const u = await refreshMe();
    if (u) {
      setMyTeach(u.skillsToTeach || []);
      setMyLearn(u.skillsToLearn || []);
    }
  };

  useEffect(() => {
    loadSkills();
    loadMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateSkill = async () => {
    if (!newSkillName.trim()) return;
    const { data } = await api.post("/skills", { skillName: newSkillName });
    toast.success(`"${data.skill.skillName}" added to skill list`);
    setNewSkillName("");
    loadSkills();
    setForm((f) => ({ ...f, skillId: data.skill._id }));
  };

  const handleAddTeach = async () => {
    if (!form.skillId) return toast.error("Select a skill first");
    await api.post("/skills/my-skills", form);
    toast.success("Skill added to your profile");
    setShowAdd(false);
    loadMe();
  };

  const handleAddLearn = async () => {
    if (!form.skillId) return toast.error("Select a skill first");
    await api.post("/skills/learning-goals", { skillId: form.skillId, priority: form.priority });
    toast.success("Learning goal added");
    setShowAdd(false);
    loadMe();
  };

  const removeTeach = async (entryId) => {
    await api.delete(`/skills/my-skills/${entryId}`);
    toast.success("Removed");
    loadMe();
  };

  const removeLearn = async (entryId) => {
    await api.delete(`/skills/learning-goals/${entryId}`);
    toast.success("Removed");
    loadMe();
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-1">Your Skills</h1>
      <p className="text-slate-500 mb-8">Add what you know and what you want to learn — this powers your matches.</p>

      <div className="flex gap-2 mb-6 bg-violet-50 p-1.5 rounded-2xl w-fit">
        <button onClick={() => setTab("teach")} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${tab === "teach" ? "bg-white shadow-md text-violet-700" : "text-slate-500"}`}>
          <Award className="w-4 h-4 inline mr-1.5" /> Skills I Know
        </button>
        <button onClick={() => setTab("learn")} className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-colors ${tab === "learn" ? "bg-white shadow-md text-violet-700" : "text-slate-500"}`}>
          <BookOpen className="w-4 h-4 inline mr-1.5" /> Want to Learn
        </button>
      </div>

      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={() => { setForm({ skillId: "", level: "Beginner", experience: "", certificate: "No", priority: "Medium" }); setShowAdd(true); }}>
          <Plus className="w-4 h-4" /> Add {tab === "teach" ? "Skill" : "Learning Goal"}
        </Button>
      </div>

      {tab === "teach" ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {myTeach.length === 0 && <p className="text-slate-400 col-span-2 text-center py-10">No skills added yet.</p>}
          {myTeach.map((s) => (
            <Card key={s._id} className="p-5 flex items-start justify-between">
              <div>
                <p className="font-bold text-lg">{s.skill?.skillName}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <Pill color="violet">{s.level}</Pill>
                  {s.experience && <Pill color="sky">{s.experience}</Pill>}
                  {s.certificate === "Yes" && <Pill color="mint"><Star className="w-3 h-3 inline mr-1" />Certified</Pill>}
                </div>
              </div>
              <button onClick={() => removeTeach(s._id)} className="text-slate-300 hover:text-magenta-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {myLearn.length === 0 && <p className="text-slate-400 col-span-2 text-center py-10">No learning goals added yet.</p>}
          {myLearn.map((s) => (
            <Card key={s._id} className="p-5 flex items-start justify-between">
              <div>
                <p className="font-bold text-lg">{s.skill?.skillName}</p>
                <Pill color="magenta" className="mt-2">{s.priority} priority</Pill>
              </div>
              <button onClick={() => removeLearn(s._id)} className="text-slate-300 hover:text-magenta-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </Card>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl">Add {tab === "teach" ? "a Skill" : "a Learning Goal"}</h3>
                <button onClick={() => setShowAdd(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <label className="text-sm font-semibold text-slate-600 mb-1 block">Skill</label>
              <select className={inputCls + " mb-2"} value={form.skillId} onChange={(e) => setForm({ ...form, skillId: e.target.value })}>
                <option value="">Select a skill</option>
                {allSkills.map((s) => <option key={s._id} value={s._id}>{s.skillName}</option>)}
              </select>

              <div className="flex gap-2 mb-4">
                <input className={inputCls} placeholder="Or add a new skill..." value={newSkillName} onChange={(e) => setNewSkillName(e.target.value)} />
                <Button type="button" variant="secondary" size="sm" onClick={handleCreateSkill}><Plus className="w-4 h-4" /></Button>
              </div>

              {tab === "teach" ? (
                <>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Experience Level</label>
                  <select className={inputCls + " mb-4"} value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                    {levels.map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Years of Experience</label>
                  <input className={inputCls + " mb-4"} placeholder="e.g. 3 years" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Certificate</label>
                  <select className={inputCls + " mb-6"} value={form.certificate} onChange={(e) => setForm({ ...form, certificate: e.target.value })}>
                    <option>No</option>
                    <option>Yes</option>
                  </select>
                  <Button className="w-full" onClick={handleAddTeach}>Add Skill</Button>
                </>
              ) : (
                <>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Priority</label>
                  <select className={inputCls + " mb-6"} value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    {priorities.map((p) => <option key={p}>{p}</option>)}
                  </select>
                  <Button className="w-full" onClick={handleAddLearn}>Add Learning Goal</Button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MySkills;
