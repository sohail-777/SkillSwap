import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Calendar, Video, MapPin, X, FileText, Link as LinkIcon, Star, CheckCircle2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Pill, Avatar } from "../components/ui/UI";

const ProgressBar = ({ value }) => (
  <div className="w-full h-2.5 bg-violet-100 rounded-full overflow-hidden">
    <motion.div
      className="h-full bg-swap-gradient rounded-full"
      initial={{ width: 0 }}
      animate={{ width: `${value}%` }}
      transition={{ duration: 0.6 }}
    />
  </div>
);

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progressModal, setProgressModal] = useState(null);
  const [resourceModal, setResourceModal] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [progressForm, setProgressForm] = useState({});
  const [resourceForm, setResourceForm] = useState({ type: "notes", title: "", url: "" });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });

  const load = async () => {
    const { data } = await api.get("/sessions");
    setSessions(data.sessions);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const isTeacher = (s) => s.swap.sender._id === user._id;

  const openProgress = (s) => {
    setProgressForm({
      progressPercent: s.progressPercent,
      teacherCompleted: s.teacherUpdate?.completed,
      homeworkGiven: s.teacherUpdate?.homeworkGiven || "",
      remarks: s.teacherUpdate?.remarks || "",
      learnerCompleted: s.learnerUpdate?.completed,
      needRevision: s.learnerUpdate?.needRevision,
      needPractice: s.learnerUpdate?.needPractice,
    });
    setProgressModal(s);
  };

  const saveProgress = async () => {
    const teacher = isTeacher(progressModal);
    const payload = { progressPercent: progressForm.progressPercent };
    if (teacher) {
      payload.teacherUpdate = { completed: progressForm.teacherCompleted, homeworkGiven: progressForm.homeworkGiven, remarks: progressForm.remarks };
    } else {
      payload.learnerUpdate = { completed: progressForm.learnerCompleted, needRevision: progressForm.needRevision, needPractice: progressForm.needPractice };
    }
    await api.put(`/sessions/${progressModal._id}`, payload);
    toast.success("Progress updated");
    setProgressModal(null);
    load();
  };

  const markCompleted = async (s) => {
    await api.put(`/sessions/${s._id}`, { status: "completed", progressPercent: 100 });
    toast.success("Session marked as completed 🎉");
    load();
  };

  const addResource = async () => {
    await api.post(`/sessions/${resourceModal._id}/resources`, resourceForm);
    toast.success("Resource shared");
    setResourceModal(null);
    setResourceForm({ type: "notes", title: "", url: "" });
    load();
  };

  const submitReview = async () => {
    const revieweeId = isTeacher(reviewModal) ? reviewModal.swap.receiver._id : reviewModal.swap.sender._id;
    try {
      await api.post("/reviews", { sessionId: reviewModal._id, revieweeId, rating: reviewForm.rating, comment: reviewForm.comment });
      toast.success("Review submitted — thank you!");
      setReviewModal(null);
      setReviewForm({ rating: 5, comment: "" });
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not submit review");
    }
  };

  const upcoming = sessions.filter((s) => s.status === "scheduled");
  const completed = sessions.filter((s) => s.status === "completed");
  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  const SessionCard = ({ s }) => {
    const other = isTeacher(s) ? s.swap.receiver : s.swap.sender;
    return (
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar src={other.profileImage} name={other.name} size="w-11 h-11" />
            <div>
              <p className="font-bold">{other.name}</p>
              <p className="text-xs text-slate-400">{new Date(s.date).toDateString()} · {s.time}</p>
            </div>
          </div>
          <Pill color={s.mode === "online" ? "sky" : "sunny"}>
            {s.mode === "online" ? <Video className="w-3 h-3 inline mr-1" /> : <MapPin className="w-3 h-3 inline mr-1" />}
            {s.mode}
          </Pill>
        </div>

        <div className="flex items-center gap-2 text-sm mb-3">
          <Pill color="violet">{s.swap.teachSkill?.skillName}</Pill>
          <Pill color="magenta">{s.swap.learnSkill?.skillName}</Pill>
        </div>

        <div className="mb-3">
          <div className="flex justify-between text-xs text-slate-500 mb-1">
            <span>Progress</span>
            <span>{s.progressPercent}%</span>
          </div>
          <ProgressBar value={s.progressPercent} />
        </div>

        {s.meetingLink && s.status === "scheduled" && (
          <a href={s.meetingLink} target="_blank" rel="noreferrer" className="text-xs text-violet-600 font-semibold hover:underline flex items-center gap-1 mb-3">
            <LinkIcon className="w-3 h-3" /> Join meeting
          </a>
        )}

        {s.resources?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {s.resources.map((r, i) => (
              <a key={i} href={r.url} target="_blank" rel="noreferrer" className="text-xs px-2 py-1 bg-mint-50 text-mint-700 rounded-full font-semibold flex items-center gap-1">
                <FileText className="w-3 h-3" /> {r.title || r.type}
              </a>
            ))}
          </div>
        )}

        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="secondary" onClick={() => openProgress(s)}>Update Progress</Button>
          <Button size="sm" variant="secondary" onClick={() => setResourceModal(s)}><FileText className="w-4 h-4" /> Share Resource</Button>
          {s.status === "scheduled" && (
            <Button size="sm" variant="success" onClick={() => markCompleted(s)}><CheckCircle2 className="w-4 h-4" /> Mark Completed</Button>
          )}
          {s.status === "completed" && (
            <Button size="sm" onClick={() => setReviewModal(s)}><Star className="w-4 h-4" /> Leave Review</Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-1">Your Sessions</h1>
      <p className="text-slate-500 mb-8">Track progress, share resources, and complete learning sessions.</p>

      {loading ? (
        <div className="py-20 flex justify-center"><div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" /></div>
      ) : (
        <>
          <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><Calendar className="w-5 h-5 text-violet-600" /> Upcoming ({upcoming.length})</h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {upcoming.length === 0 && <p className="text-slate-400 text-sm">No upcoming sessions.</p>}
            {upcoming.map((s) => <SessionCard key={s._id} s={s} />)}
          </div>

          <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><CheckCircle2 className="w-5 h-5 text-mint-600" /> Completed ({completed.length})</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {completed.length === 0 && <p className="text-slate-400 text-sm">No completed sessions yet.</p>}
            {completed.map((s) => <SessionCard key={s._id} s={s} />)}
          </div>
        </>
      )}

      <AnimatePresence>
        {progressModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setProgressModal(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl">Update Progress</h3>
                <button onClick={() => setProgressModal(null)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <label className="text-sm font-semibold text-slate-600 mb-1 block">Progress: {progressForm.progressPercent}%</label>
              <input type="range" min="0" max="100" className="w-full mb-4 accent-violet-600" value={progressForm.progressPercent} onChange={(e) => setProgressForm({ ...progressForm, progressPercent: Number(e.target.value) })} />

              {isTeacher(progressModal) ? (
                <>
                  <label className="flex items-center gap-2 mb-3 text-sm font-semibold">
                    <input type="checkbox" checked={progressForm.teacherCompleted} onChange={(e) => setProgressForm({ ...progressForm, teacherCompleted: e.target.checked })} /> Completed
                  </label>
                  <textarea className={inputCls + " mb-3"} placeholder="Homework given..." value={progressForm.homeworkGiven} onChange={(e) => setProgressForm({ ...progressForm, homeworkGiven: e.target.value })} />
                  <textarea className={inputCls + " mb-6"} placeholder="Remarks..." value={progressForm.remarks} onChange={(e) => setProgressForm({ ...progressForm, remarks: e.target.value })} />
                </>
              ) : (
                <>
                  <label className="flex items-center gap-2 mb-3 text-sm font-semibold">
                    <input type="checkbox" checked={progressForm.learnerCompleted} onChange={(e) => setProgressForm({ ...progressForm, learnerCompleted: e.target.checked })} /> Completed
                  </label>
                  <label className="flex items-center gap-2 mb-3 text-sm font-semibold">
                    <input type="checkbox" checked={progressForm.needRevision} onChange={(e) => setProgressForm({ ...progressForm, needRevision: e.target.checked })} /> Need Revision
                  </label>
                  <label className="flex items-center gap-2 mb-6 text-sm font-semibold">
                    <input type="checkbox" checked={progressForm.needPractice} onChange={(e) => setProgressForm({ ...progressForm, needPractice: e.target.checked })} /> Need Practice
                  </label>
                </>
              )}
              <Button className="w-full" onClick={saveProgress}>Save Progress</Button>
            </motion.div>
          </motion.div>
        )}

        {resourceModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setResourceModal(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl">Share a Resource</h3>
                <button onClick={() => setResourceModal(null)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <select className={inputCls + " mb-3"} value={resourceForm.type} onChange={(e) => setResourceForm({ ...resourceForm, type: e.target.value })}>
                <option value="notes">Notes</option><option value="pdf">PDF</option><option value="video">Video</option><option value="github">GitHub Link</option><option value="assignment">Assignment</option>
              </select>
              <input className={inputCls + " mb-3"} placeholder="Title" value={resourceForm.title} onChange={(e) => setResourceForm({ ...resourceForm, title: e.target.value })} />
              <input className={inputCls + " mb-6"} placeholder="URL / Link" value={resourceForm.url} onChange={(e) => setResourceForm({ ...resourceForm, url: e.target.value })} />
              <Button className="w-full" onClick={addResource}>Share Resource</Button>
            </motion.div>
          </motion.div>
        )}

        {reviewModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setReviewModal(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl">Leave a Review</h3>
                <button onClick={() => setReviewModal(null)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>
              <div className="flex justify-center gap-1 mb-6">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} onClick={() => setReviewForm({ ...reviewForm, rating: n })}>
                    <Star className={`w-8 h-8 ${n <= reviewForm.rating ? "fill-sunny-400 text-sunny-400" : "text-slate-200"}`} />
                  </button>
                ))}
              </div>
              <textarea className={inputCls + " mb-6"} rows={3} placeholder="Very patient teacher, explained everything clearly..." value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} />
              <Button className="w-full" onClick={submitReview}>Submit Review</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Sessions;
