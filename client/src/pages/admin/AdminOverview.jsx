import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from "recharts";
import { Users, Repeat, Calendar, BookOpen, Star, UserCheck, UserX } from "lucide-react";
import api from "../../services/api";
import { Card, Spinner, Avatar } from "../../components/ui/UI";

const COLORS = ["#7C3AED", "#EC4899", "#F59E0B", "#10B981", "#0EA5E9", "#F472B6"];

const StatBox = ({ icon: Icon, label, value, color }) => (
  <Card className="p-5 flex items-center gap-4">
    <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center shrink-0`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-xl font-extrabold font-display">{value}</p>
      <p className="text-xs text-slate-500 font-semibold">{label}</p>
    </div>
  </Card>
);

const AdminOverview = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/stats").then(({ data }) => setData(data));
  }, []);

  if (!data) return <div className="py-20 flex justify-center"><Spinner className="w-10 h-10" /></div>;

  const { stats, popularSkills, topTeachers, topLearners, signupTrend } = data;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatBox icon={Users} label="Total Users" value={stats.totalUsers} color="from-violet-500 to-violet-700" />
        <StatBox icon={UserCheck} label="Active Users" value={stats.activeUsers} color="from-mint-500 to-mint-700" />
        <StatBox icon={UserX} label="Blocked Users" value={stats.blockedUsers} color="from-magenta-500 to-magenta-700" />
        <StatBox icon={Repeat} label="Total Swaps" value={stats.totalSwaps} color="from-sunny-500 to-sunny-700" />
        <StatBox icon={Calendar} label="Total Sessions" value={stats.totalSessions} color="from-sky-500 to-sky-700" />
        <StatBox icon={BookOpen} label="Total Skills" value={stats.totalSkills} color="from-violet-500 to-magenta-500" />
        <StatBox icon={Star} label="Total Reviews" value={stats.totalReviews} color="from-magenta-500 to-sunny-500" />
        <StatBox icon={Repeat} label="Completed Swaps" value={stats.completedSwaps} color="from-mint-500 to-sky-500" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-bold mb-4">Signup Trend</h3>
          {signupTrend.length === 0 ? <p className="text-slate-400 text-sm py-10 text-center">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={signupTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F3E8FF" />
                <XAxis dataKey="_id" fontSize={11} stroke="#94A3B8" />
                <YAxis fontSize={11} stroke="#94A3B8" />
                <Tooltip contentStyle={{ borderRadius: "12px" }} />
                <Line type="monotone" dataKey="count" stroke="#7C3AED" strokeWidth={3} dot={{ fill: "#EC4899" }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card className="p-6">
          <h3 className="font-bold mb-4">Popular Skills</h3>
          {popularSkills.length === 0 ? <p className="text-slate-400 text-sm py-10 text-center">No data yet.</p> : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={popularSkills} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={85} label={(e) => e.name}>
                  {popularSkills.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: "12px" }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="font-bold mb-4">Top Teachers</h3>
          <div className="space-y-3">
            {topTeachers.map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <Avatar src={u.profileImage} name={u.name} size="w-9 h-9" />
                <p className="flex-1 font-semibold text-sm">{u.name}</p>
                <p className="text-xs text-slate-400 font-bold">{Math.round(u.hoursTaught)} hrs</p>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-bold mb-4">Top Learners</h3>
          <div className="space-y-3">
            {topLearners.map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <Avatar src={u.profileImage} name={u.name} size="w-9 h-9" />
                <p className="flex-1 font-semibold text-sm">{u.name}</p>
                <p className="text-xs text-slate-400 font-bold">{Math.round(u.hoursLearned)} hrs</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminOverview;
