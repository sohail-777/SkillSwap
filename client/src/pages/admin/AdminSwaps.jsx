import { useEffect, useState } from "react";
import api from "../../services/api";
import { Card, Spinner, Pill } from "../../components/ui/UI";

const statusColor = { pending: "sunny", accepted: "mint", rejected: "magenta", cancelled: "violet", completed: "sky", scheduled: "sky", ongoing: "sunny" };

const AdminSwaps = () => {
  const [tab, setTab] = useState("swaps");
  const [swaps, setSwaps] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/admin/swaps"), api.get("/admin/sessions")]).then(([s, sess]) => {
      setSwaps(s.data.swaps);
      setSessions(sess.data.sessions);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-20 flex justify-center"><Spinner /></div>;

  return (
    <div>
      <div className="flex gap-2 mb-6 bg-violet-50 p-1.5 rounded-2xl w-fit">
        <button onClick={() => setTab("swaps")} className={`px-5 py-2.5 rounded-xl font-bold text-sm ${tab === "swaps" ? "bg-white shadow-md text-violet-700" : "text-slate-500"}`}>Swap Requests</button>
        <button onClick={() => setTab("sessions")} className={`px-5 py-2.5 rounded-xl font-bold text-sm ${tab === "sessions" ? "bg-white shadow-md text-violet-700" : "text-slate-500"}`}>Sessions</button>
      </div>

      {tab === "swaps" ? (
        <Card className="overflow-x-auto" hover={false}>
          <table className="w-full text-sm">
            <thead className="bg-violet-50 text-slate-500 text-left">
              <tr><th className="p-4">Sender</th><th className="p-4">Receiver</th><th className="p-4">Teach</th><th className="p-4">Learn</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody>
              {swaps.map((s) => (
                <tr key={s._id} className="border-t border-violet-50">
                  <td className="p-4">{s.sender?.name}</td>
                  <td className="p-4">{s.receiver?.name}</td>
                  <td className="p-4">{s.teachSkill?.skillName}</td>
                  <td className="p-4">{s.learnSkill?.skillName}</td>
                  <td className="p-4"><Pill color={statusColor[s.status]}>{s.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <Card className="overflow-x-auto" hover={false}>
          <table className="w-full text-sm">
            <thead className="bg-violet-50 text-slate-500 text-left">
              <tr><th className="p-4">Participants</th><th className="p-4">Date</th><th className="p-4">Mode</th><th className="p-4">Progress</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s._id} className="border-t border-violet-50">
                  <td className="p-4">{s.swap?.sender?.name} ⇄ {s.swap?.receiver?.name}</td>
                  <td className="p-4">{new Date(s.date).toLocaleDateString()} {s.time}</td>
                  <td className="p-4"><Pill color="sky">{s.mode}</Pill></td>
                  <td className="p-4">{s.progressPercent}%</td>
                  <td className="p-4"><Pill color={statusColor[s.status]}>{s.status}</Pill></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
};

export default AdminSwaps;
