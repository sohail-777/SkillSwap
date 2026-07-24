import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, MapPin, X } from "lucide-react";
import api from "../services/api";
import { Card, Spinner, Pill, Avatar, StarRating, Button } from "../components/ui/UI";

const SearchUsers = () => {
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState({ skill: "", city: "", level: "", rating: "" });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);

  const runSearch = useCallback(async () => {
    setLoading(true);
    try {
      const params = { skill: filters.skill || q, city: filters.city, level: filters.level, rating: filters.rating };
      const { data } = await api.get("/users/search", { params });
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  }, [q, filters]);

  useEffect(() => {
    runSearch();
    api.get("/users/bookmarks").then(({ data }) => setRecentSearches(data.recentSearches || []));
  }, [runSearch]);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (q.trim()) await api.post("/users/recent-search", { term: q.trim() });
    runSearch();
  };

  const inputCls = "w-full px-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors";

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-bold mb-1">Find Skill Partners</h1>
      <p className="text-slate-500 mb-6">Search by skill, city, experience level, and more.</p>

      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            className={inputCls + " pl-11"}
            placeholder="Search skill, e.g. Python"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
        <Button type="button" variant="secondary" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal className="w-4 h-4" /> Filters
        </Button>
      </form>

      {recentSearches.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <span className="text-xs text-slate-400 font-semibold">Recent:</span>
          {recentSearches.map((t) => (
            <button key={t} onClick={() => setQ(t)} className="text-xs px-3 py-1 bg-violet-50 rounded-full text-violet-600 font-semibold hover:bg-violet-100">
              {t}
            </button>
          ))}
        </div>
      )}

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-8 overflow-hidden">
          <Card className="p-5 grid sm:grid-cols-4 gap-4">
            <input className={inputCls} placeholder="City" value={filters.city} onChange={(e) => setFilters({ ...filters, city: e.target.value })} />
            <select className={inputCls} value={filters.level} onChange={(e) => setFilters({ ...filters, level: e.target.value })}>
              <option value="">Any Level</option>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option><option>Expert</option>
            </select>
            <select className={inputCls} value={filters.rating} onChange={(e) => setFilters({ ...filters, rating: e.target.value })}>
              <option value="">Any Rating</option>
              <option value="4">4+ Stars</option>
              <option value="3">3+ Stars</option>
            </select>
            <Button variant="ghost" onClick={() => setFilters({ skill: "", city: "", level: "", rating: "" })}>
              <X className="w-4 h-4" /> Clear
            </Button>
          </Card>
        </motion.div>
      )}

      {loading ? (
        <div className="py-20 flex justify-center"><Spinner className="w-10 h-10" /></div>
      ) : users.length === 0 ? (
        <Card className="p-10 text-center text-slate-400">No users found. Try a different search.</Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u, i) => (
            <motion.div key={u._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
              <Card className="p-6 h-full flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <Avatar src={u.profileImage} name={u.name} size="w-14 h-14" />
                  <div>
                    <p className="font-bold">{u.name}</p>
                    <StarRating rating={u.rating} size={13} />
                    {u.city && <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" />{u.city}</p>}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(u.skillsToTeach || []).filter((s) => s.skill).slice(0, 3).map((s) => (
                    <Pill key={s._id} color="violet">{s.skill?.skillName} · {s.level}</Pill>
                  ))}
                </div>
                <Link to={`/users/${u._id}`} className="mt-auto">
                  <Button size="sm" className="w-full">View Profile</Button>
                </Link>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchUsers;
