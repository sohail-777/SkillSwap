import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Clock, GraduationCap, Flame, Trophy, Bell, Calendar, TrendingUp, ArrowRight } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Card, Spinner, Pill, Avatar } from "../components/ui/UI";

const StatCard = ({ icon: Icon, label, value, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
    <Card className="p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-2xl font-extrabold font-display">{value}</p>
        <p className="text-xs text-slate-500 font-semibold">{label}</p>
      </div>
    </Card>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard").then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner className="w-12 h-12" /></div>;

  const chartData = Object.entries(data?.monthlyData || {}).map(([month, hours]) => ({ month, hours: Math.round(hours * 10) / 10 }));

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold">Hey {user?.name?.split(" ")[0]} 👋</h1>
          <p className="text-slate-500">Here's your learning journey at a glance.</p>
        </div>
        <Link to="/matches" className="px-5 py-3 bg-swap-gradient text-white font-bold rounded-2xl shadow-glow hover:brightness-110 flex items-center gap-2 w-fit">
          Find a match <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Clock} label="Hours Learned" value={data.stats.hoursLearned} color="from-violet-500 to-violet-700" delay={0} />
        <StatCard icon={GraduationCap} label="Hours Taught" value={data.stats.hoursTaught} color="from-magenta-500 to-magenta-700" delay={0.05} />
        <StatCard icon={Flame} label="Current Streak" value={data.stats.streak} color="from-sunny-500 to-sunny-700" delay={0.1} />
        <StatCard icon={Trophy} label="Badges Earned" value={data.stats.badges.length} color="from-mint-500 to-mint-700" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-violet-600" />
            <h2 className="font-bold text-lg">Monthly Learning Hours</h2>
          </div>
          {chartData.length === 0 ? (
            <p className="text-slate-400 text-sm py-16 text-center">Complete a session to see your progress here.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" />
                <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #DDD6FE" }} />
                <Bar dataKey="hours" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}

          <div className="grid sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-violet-50">
            <div className="text-center">
              <p className="text-xl font-extrabold text-violet-700">{data.stats.completedSessions}</p>
              <p className="text-xs text-slate-500">Sessions Completed</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-extrabold text-magenta-600">{data.stats.totalSwaps}</p>
              <p className="text-xs text-slate-500">Total Swaps</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-extrabold text-sunny-600">{data.stats.rating || "—"}</p>
              <p className="text-xs text-slate-500">Average Rating</p>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-magenta-600" />
                <h2 className="font-bold text-lg">Pending Requests</h2>
              </div>
              <Pill color="magenta">{data.stats.pendingRequests}</Pill>
            </div>
            <Link to="/swaps" className="text-sm font-semibold text-violet-700 hover:underline flex items-center gap-1">
              View swap requests <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-mint-600" />
              <h2 className="font-bold text-lg">Upcoming Sessions</h2>
            </div>
            {data.upcoming.length === 0 ? (
              <p className="text-sm text-slate-400">No upcoming sessions scheduled.</p>
            ) : (
              <div className="space-y-3">
                {data.upcoming.map((s) => (
                  <div key={s._id} className="p-3 bg-violet-50 rounded-2xl">
                    <p className="text-sm font-bold">{s.swap?.teachSkill?.skillName} ⇄ {s.swap?.learnSkill?.skillName}</p>
                    <p className="text-xs text-slate-500">{new Date(s.date).toDateString()} at {s.time}</p>
                  </div>
                ))}
              </div>
            )}
            <Link to="/sessions" className="text-sm font-semibold text-violet-700 hover:underline flex items-center gap-1 mt-3">
              View all sessions <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Card>

          {data.stats.badges.length > 0 && (
            <Card className="p-6">
              <h2 className="font-bold text-lg mb-4">Your Badges</h2>
              <div className="flex flex-wrap gap-2">
                {data.stats.badges.map((b) => (
                  <div key={b._id} title={b.description} className="px-3 py-2 bg-gradient-to-br from-sunny-100 to-magenta-100 rounded-xl text-sm font-bold flex items-center gap-1.5">
                    <span>{b.icon}</span> {b.badgeName}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
