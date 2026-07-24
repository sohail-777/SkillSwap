import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Repeat, MapPin, Sparkles } from "lucide-react";
import api from "../services/api";
import { Card, Spinner, Pill, Avatar, StarRating, Button } from "../components/ui/UI";

const ringColor = (score) => {
  if (score >= 80) return "text-mint-500";
  if (score >= 50) return "text-sunny-500";
  return "text-violet-400";
};

const MatchRing = ({ score }) => {
  const r = 26;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;
  return (
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 -rotate-90">
        <circle cx="32" cy="32" r={r} stroke="#F3E8FF" strokeWidth="6" fill="none" />
        <circle
          cx="32" cy="32" r={r} strokeWidth="6" fill="none" strokeLinecap="round"
          stroke="currentColor" className={ringColor(score)}
          strokeDasharray={c} strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-extrabold">{score}%</span>
    </div>
  );
};

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/matches").then(({ data }) => {
      setMatches(data.matches || []);
      if (data.message) setMessage(data.message);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles className="w-6 h-6 text-magenta-500" />
        <h1 className="font-display text-3xl font-bold">Recommended Partners</h1>
      </div>
      <p className="text-slate-500 mb-8">People whose skills complement yours — ranked by our matching engine.</p>

      {loading && <div className="py-20 flex justify-center"><Spinner className="w-10 h-10" /></div>}

      {!loading && message && (
        <Card className="p-10 text-center">
          <p className="text-slate-500 mb-4">{message}</p>
          <Link to="/skills"><Button>Add your skills</Button></Link>
        </Card>
      )}

      {!loading && !message && matches.length === 0 && (
        <Card className="p-10 text-center text-slate-400">No matches found yet. Check back soon!</Card>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((m, i) => (
          <motion.div key={m.user._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <Card className="p-6 h-full flex flex-col">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Avatar src={m.user.profileImage} name={m.user.name} size="w-14 h-14" />
                  <div>
                    <p className="font-bold">{m.user.name}</p>
                    <StarRating rating={m.user.rating} size={13} />
                    {m.user.city && <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{m.user.city}</p>}
                  </div>
                </div>
                <MatchRing score={m.score} />
              </div>

              {m.hasMutualSkillMatch && (
                <Pill color="mint" className="w-fit mb-3"><Repeat className="w-3 h-3 inline mr-1" /> Mutual Match!</Pill>
              )}

              <div className="mb-2">
                <p className="text-xs font-semibold text-slate-400 mb-1">Teaches</p>
                <div className="flex flex-wrap gap-1.5">
                  {(m.user.skillsToTeach || []).slice(0, 3).map((s) => (
                    <Pill key={s._id} color="violet">{s.skill?.skillName}</Pill>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <p className="text-xs font-semibold text-slate-400 mb-1">Wants to learn</p>
                <div className="flex flex-wrap gap-1.5">
                  {(m.user.skillsToLearn || []).slice(0, 3).map((s) => (
                    <Pill key={s._id} color="magenta">{s.skill?.skillName}</Pill>
                  ))}
                </div>
              </div>

              <Link to={`/users/${m.user._id}`} className="mt-auto">
                <Button size="sm" className="w-full">View Profile</Button>
              </Link>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Matches;
