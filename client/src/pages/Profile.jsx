import { useState, useRef } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Camera, Save, Github, Linkedin, Globe, MapPin, Languages, Clock3 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Avatar } from "../components/ui/UI";

const Profile = () => {
  const { user, setUser } = useAuth();
  const fileRef = useRef();
  const [form, setForm] = useState({
    name: user?.name || "",
    bio: user?.bio || "",
    college: user?.college || "",
    occupation: user?.occupation || "",
    experience: user?.experience || "",
    languages: (user?.languages || []).join(", "),
    availability: user?.availability || "",
    location: user?.location || "",
    city: user?.city || "",
    phone: user?.phone || "",
    github: user?.github || "",
    linkedin: user?.linkedin || "",
    portfolio: user?.portfolio || "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(user?.profileImage);
  const [saving, setSaving] = useState(false);

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "languages") fd.append(k, v);
        else fd.append(k, v);
      });
      if (imageFile) fd.append("profileImage", imageFile);

      const { data } = await api.put("/users/profile", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUser({ ...user, ...data.user, languages: data.user.languages });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-1">Your Profile</h1>
      <p className="text-slate-500 mb-8">This is what other members see when they view your profile.</p>

      <motion.form onSubmit={handleSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Card className="p-6 sm:p-8 mb-6">
          <div className="flex items-center gap-6 mb-8">
            <div className="relative">
              <Avatar src={preview} name={form.name} size="w-24 h-24" />
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="absolute bottom-0 right-0 w-8 h-8 bg-swap-gradient rounded-full flex items-center justify-center shadow-glow"
              >
                <Camera className="w-4 h-4 text-white" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" onChange={handleImage} className="hidden" />
            </div>
            <div>
              <p className="font-bold text-lg">{form.name}</p>
              <p className="text-sm text-slate-500">{user?.email}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Name</label>
              <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">City</label>
              <input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Bio</label>
              <textarea rows={3} maxLength={500} className={inputCls} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell others about yourself..." />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">College</label>
              <input className={inputCls} value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Occupation</label>
              <input className={inputCls} value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Experience</label>
              <input className={inputCls} value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} placeholder="e.g. 3 years in tech" />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><Clock3 className="w-3.5 h-3.5" /> Availability</label>
              <select className={inputCls} value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
                <option value="">Select</option>
                <option>Weekdays</option>
                <option>Weekends</option>
                <option>Evenings</option>
                <option>Flexible</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><Languages className="w-3.5 h-3.5" /> Languages (comma separated)</label>
              <input className={inputCls} value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} placeholder="English, Hindi" />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Location</label>
              <input className={inputCls} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8 mb-6">
          <h3 className="font-bold mb-4">Links</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><Github className="w-3.5 h-3.5" /> GitHub</label>
              <input className={inputCls} value={form.github} onChange={(e) => setForm({ ...form, github: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><Linkedin className="w-3.5 h-3.5" /> LinkedIn</label>
              <input className={inputCls} value={form.linkedin} onChange={(e) => setForm({ ...form, linkedin: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-600 mb-1 flex items-center gap-1"><Globe className="w-3.5 h-3.5" /> Portfolio</label>
              <input className={inputCls} value={form.portfolio} onChange={(e) => setForm({ ...form, portfolio: e.target.value })} />
            </div>
          </div>
        </Card>

        <Button type="submit" disabled={saving}>
          <Save className="w-5 h-5" /> {saving ? "Saving..." : "Save Profile"}
        </Button>
      </motion.form>
    </div>
  );
};

export default Profile;
