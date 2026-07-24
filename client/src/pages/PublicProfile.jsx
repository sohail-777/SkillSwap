import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { MapPin, Github, Linkedin, Globe, Repeat, MessageCircle, Bookmark, X, Clock3, Languages } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Pill, Avatar, StarRating } from "../components/ui/UI";

const PublicProfile = () => {
  const { id } = useParams();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showRequest, setShowRequest] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [form, setForm] = useState({ teachSkill: "", learnSkill: "", preferredTime: "Weekend", message: "" });

  const load = async () => {
    setLoading(true);
    const { data } = await api.get(`/users/${id}`);
    setProfile(data.user);
    setReviews(data.reviews);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleBookmark = async () => {
    const { data } = await api.post(`/users/bookmark/${id}`);
    setBookmarked(data.bookmarked);
    toast.success(data.bookmarked ? "Bookmarked!" : "Removed from bookmarks");
  };

  const handleSendRequest = async () => {
    if (!form.teachSkill || !form.learnSkill) return toast.error("Select skills for both sides");
    try {
      await api.post("/swaps", {
        receiverId: id,
        teachSkill: form.teachSkill,
        learnSkill: form.learnSkill,
        preferredTime: form.preferredTime,
        message: form.message,
      });
      toast.success("Swap request sent!");
      setShowRequest(false);
      navigate("/swaps");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to send request");
    }
  };

  if (loading || !profile) {
    return <div className="min-h-[60vh] flex items-center justify-center"><div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" /></div>;
  }

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Card className="p-8 mb-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-mesh opacity-40 -z-0" />
        <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
          <Avatar src={profile.profileImage} name={profile.name} size="w-28 h-28" />
          <div className="flex-1">
            <h1 className="font-display text-2xl font-bold">{profile.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <StarRating rating={profile.rating} />
              <span className="text-sm text-slate-500">({profile.totalReviews} reviews)</span>
            </div>
            <div className="flex flex-wrap gap-3 mt-3 text-sm text-slate-500">
              {profile.city && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{profile.city}</span>}
              {profile.availability && <span className="flex items-center gap-1"><Clock3 className="w-4 h-4" />{profile.availability}</span>}
              {profile.languages?.length > 0 && <span className="flex items-center gap-1"><Languages className="w-4 h-4" />{profile.languages.join(", ")}</span>}
            </div>
            {profile.bio && <p className="text-slate-600 mt-3 max-w-xl">{profile.bio}</p>}
            <div className="flex gap-3 mt-3">
              {profile.github && <a href={profile.github} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-violet-600"><Github className="w-5 h-5" /></a>}
              {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-violet-600"><Linkedin className="w-5 h-5" /></a>}
              {profile.portfolio && <a href={profile.portfolio} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-violet-600"><Globe className="w-5 h-5" /></a>}
            </div>
          </div>

          {me?._id !== profile._id && (
            <div className="flex sm:flex-col gap-2">
              <Button onClick={() => setShowRequest(true)}><Repeat className="w-4 h-4" /> Request Swap</Button>
              <Link to={`/chat/${profile._id}`}><Button variant="secondary" className="w-full"><MessageCircle className="w-4 h-4" /> Chat</Button></Link>
              <Button variant="ghost" onClick={handleBookmark}><Bookmark className={`w-4 h-4 ${bookmarked ? "fill-violet-600" : ""}`} /></Button>
            </div>
          )}
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <Card className="p-6">
          <h3 className="font-bold mb-4">Skills They Teach</h3>
          <div className="space-y-3">
            {(profile.skillsToTeach || []).map((s) => (
              <div key={s._id} className="flex items-center justify-between p-3 bg-violet-50 rounded-2xl">
                <div>
                  <p className="font-semibold">{s.skill?.skillName}</p>
                  <p className="text-xs text-slate-500">{s.experience}</p>
                </div>
                <Pill color="violet">{s.level}</Pill>
              </div>
            ))}
            {(!profile.skillsToTeach || profile.skillsToTeach.length === 0) && <p className="text-slate-400 text-sm">No skills listed.</p>}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-bold mb-4">Wants to Learn</h3>
          <div className="flex flex-wrap gap-2">
            {(profile.skillsToLearn || []).map((s) => (
              <Pill key={s._id} color="magenta">{s.skill?.skillName}</Pill>
            ))}
            {(!profile.skillsToLearn || profile.skillsToLearn.length === 0) && <p className="text-slate-400 text-sm">No goals listed.</p>}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h3 className="font-bold mb-4">Reviews</h3>
        {reviews.length === 0 && <p className="text-slate-400 text-sm">No reviews yet.</p>}
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r._id} className="flex gap-3 pb-4 border-b border-violet-50 last:border-0">
              <Avatar src={r.reviewer?.profileImage} name={r.reviewer?.name} size="w-10 h-10" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm">{r.reviewer?.name}</p>
                  <StarRating rating={r.rating} size={12} />
                </div>
                <p className="text-sm text-slate-500 mt-1">{r.comment}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <AnimatePresence>
        {showRequest && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowRequest(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl">Request Skill Swap</h3>
                <button onClick={() => setShowRequest(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">I will teach</label>
              <select className={inputCls + " mb-4"} value={form.teachSkill} onChange={(e) => setForm({ ...form, teachSkill: e.target.value })}>
                <option value="">Select your skill</option>
                {(me?.skillsToTeach || []).map((s) => <option key={s._id} value={s.skill?._id}>{s.skill?.skillName}</option>)}
              </select>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">I want to learn</label>
              <select className={inputCls + " mb-4"} value={form.learnSkill} onChange={(e) => setForm({ ...form, learnSkill: e.target.value })}>
                <option value="">Select their skill</option>
                {(profile.skillsToTeach || []).map((s) => <option key={s._id} value={s.skill?._id}>{s.skill?.skillName}</option>)}
              </select>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Preferred Time</label>
              <select className={inputCls + " mb-4"} value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}>
                <option>Weekend</option><option>Weekday Evening</option><option>Flexible</option>
              </select>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">Message</label>
              <textarea rows={3} className={inputCls + " mb-6"} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Hi! I'd love to swap skills with you..." />
              <Button className="w-full" onClick={handleSendRequest}>Send Request</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PublicProfile;
