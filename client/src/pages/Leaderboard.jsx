import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, GraduationCap, BookOpen, Repeat } from "lucide-react";
import api from "../services/api";
import { Card, Spinner, Avatar, StarRating, Pill } from "../components/ui/UI";

const tabs = [
  { key: "topTeachers", label: "Top Teachers", icon: GraduationCap, metric: "hoursTaught", suffix: "hrs taught" },
  { key: "topLearners", label: "Top Learners", icon: BookOpen, metric: "hoursLearned", suffix: "hrs learned" },
  { key: "mostActive", label: "Most Active", icon: Repeat, metric: "totalSwaps", suffix: "swaps" },
];

const medalColor = (i) => ["text-sunny-400", "text-slate-400", "text-orange-400"][i] || "text-violet-300";

const Leaderboard = () => {
  const [data, setData] = useState(null);
  const [badges, setBadges] = useState([]);
  const [tab, setTab] = useState("topTeachers");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/dashboard/leaderboard"), api.get("/dashboard/badges")]).then(([lb, b]) => {
      setData(lb.data);
      setBadges(b.data.badges);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-[60vh] flex items-center justify-center"><Spinner className="w-12 h-12" /></div>;

  const activeTab = tabs.find((t) => t.key === tab);
  const list = data[tab] || [];

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 mb-1">
        <Trophy className="w-7 h-7 text-sunny-500" />
        <h1 className="font-display text-3xl font-bold">Leaderboard</h1>
      </div>
      <p className="text-slate-500 mb-8">Celebrate the community's most active teachers and learners.</p>

      <div className="flex gap-2 mb-8 bg-violet-50 p-1.5 rounded-2xl w-fit flex-wrap">
        {tabs.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-1.5 transition-colors ${tab === t.key ? "bg-white shadow-md text-violet-700" : "text-slate-500"}`}>
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-3 mb-14">
        {list.map((u, i) => (
          <motion.div key={u._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="p-4 flex items-center gap-4">
              <span className={`font-display font-extrabold text-2xl w-8 text-center ${medalColor(i)}`}>{i + 1}</span>
              <Avatar src={u.profileImage} name={u.name} size="w-12 h-12" />
              <div className="flex-1">
                <p className="font-bold">{u.name}</p>
                <StarRating rating={u.rating} size={12} />
              </div>
              <Pill color="violet">{Math.round(u[activeTab.metric] * 10) / 10} {activeTab.suffix}</Pill>
            </Card>
          </motion.div>
        ))}
      </div>

      <h2 className="font-display text-2xl font-bold mb-6">All Badges</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {badges.map((b) => (
          <Card key={b._id} className="p-5 text-center">
            <p className="text-4xl mb-2">{b.icon}</p>
            <p className="font-bold text-sm mb-1">{b.badgeName}</p>
            <p className="text-xs text-slate-400">{b.description}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
