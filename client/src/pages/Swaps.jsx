import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { Check, X, Clock, Repeat, Calendar as CalendarIcon } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Button, Pill, Avatar } from "../components/ui/UI";

const statusColor = { pending: "sunny", accepted: "mint", rejected: "magenta", cancelled: "violet", completed: "sky" };

const Swaps = () => {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduleFor, setScheduleFor] = useState(null);
  const [form, setForm] = useState({ date: "", time: "", duration: 60, mode: "online", meetingLink: "", location: "" });

  const load = async () => {
    const { data } = await api.get("/swaps");
    setSwaps(data.swaps);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const respond = async (id, action) => {
    await api.put(`/swaps/${id}/respond`, { action });
    toast.success(`Request ${action}`);
    load();
  };

  const cancel = async (id) => {
    await api.delete(`/swaps/${id}`);
    toast.success("Request cancelled");
    load();
  };

  const scheduleSession = async () => {
    if (!form.date || !form.time) return toast.error("Pick a date and time");
    try {
      await api.post("/sessions", { swapId: scheduleFor._id, ...form });
      toast.success("Session scheduled!");
      setScheduleFor(null);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not schedule");
    }
  };

  const received = swaps.filter((s) => s.receiver._id === user._id);
  const sent = swaps.filter((s) => s.sender._id === user._id);

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  const SwapCard = ({ s, isReceived }) => {
    const other = isReceived ? s.sender : s.receiver;
    return (
      <Card className="p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar src={other.profileImage} name={other.name} size="w-11 h-11" />
            <div>
              <p className="font-bold">{other.name}</p>
              <p className="text-xs text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</p>
            </div>
          </div>
          <Pill color={statusColor[s.status]}>{s.status}</Pill>
        </div>
        <div className="flex items-center gap-2 text-sm mb-2 flex-wrap">
          <Pill color="violet">Teach: {s.teachSkill?.skillName}</Pill>
          <Repeat className="w-4 h-4 text-slate-300" />
          <Pill color="magenta">Learn: {s.learnSkill?.skillName}</Pill>
        </div>
        {s.message && <p className="text-sm text-slate-500 mb-3">"{s.message}"</p>}

        <div className="flex gap-2 flex-wrap">
          {isReceived && s.status === "pending" && (
            <>
              <Button size="sm" variant="success" onClick={() => respond(s._id, "accepted")}><Check className="w-4 h-4" /> Accept</Button>
              <Button size="sm" variant="danger" onClick={() => respond(s._id, "rejected")}><X className="w-4 h-4" /> Reject</Button>
            </>
          )}
          {!isReceived && s.status === "pending" && (
            <Button size="sm" variant="ghost" onClick={() => cancel(s._id)}><X className="w-4 h-4" /> Cancel Request</Button>
          )}
          {s.status === "accepted" && (
            <Button size="sm" onClick={() => setScheduleFor(s)}><CalendarIcon className="w-4 h-4" /> Schedule Session</Button>
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-1">Swap Requests</h1>
      <p className="text-slate-500 mb-8">Manage incoming and outgoing skill swap requests.</p>

      {loading ? (
        <div className="py-20 flex justify-center"><div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" /></div>
      ) : (
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><Clock className="w-5 h-5 text-violet-600" /> Received ({received.length})</h2>
            <div className="space-y-4">
              {received.length === 0 && <p className="text-slate-400 text-sm">No incoming requests.</p>}
              {received.map((s) => <SwapCard key={s._id} s={s} isReceived />)}
            </div>
          </div>
          <div>
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2"><Repeat className="w-5 h-5 text-magenta-600" /> Sent ({sent.length})</h2>
            <div className="space-y-4">
              {sent.length === 0 && <p className="text-slate-400 text-sm">No outgoing requests.</p>}
              {sent.map((s) => <SwapCard key={s._id} s={s} isReceived={false} />)}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence>
        {scheduleFor && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-violet-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setScheduleFor(null)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="bg-white rounded-4xl p-6 sm:p-8 w-full max-w-md shadow-2xl">
              <h3 className="font-bold text-xl mb-6">Schedule a Session</h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Date</label>
                  <input type="date" className={inputCls} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Time</label>
                  <input type="time" className={inputCls} value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Duration (min)</label>
                  <input type="number" className={inputCls} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1 block">Mode</label>
                  <select className={inputCls} value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })}>
                    <option value="online">Online</option>
                    <option value="offline">Offline</option>
                  </select>
                </div>
              </div>
              {form.mode === "online" ? (
                <input className={inputCls + " mb-6"} placeholder="Meeting link (Zoom, Meet, etc.)" value={form.meetingLink} onChange={(e) => setForm({ ...form, meetingLink: e.target.value })} />
              ) : (
                <input className={inputCls + " mb-6"} placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              )}
              <Button className="w-full" onClick={scheduleSession}>Confirm Session</Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Swaps;
