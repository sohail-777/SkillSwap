import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Bookmark, MapPin } from "lucide-react";
import api from "../services/api";
import { Card, Spinner, Pill, Avatar, StarRating, Button } from "../components/ui/UI";

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get("/users/bookmarks");
    setBookmarks(data.bookmarks);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const removeBookmark = async (id) => {
    await api.post(`/users/bookmark/${id}`);
    toast.success("Removed from bookmarks");
    load();
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <div className="flex items-center gap-2 mb-1">
        <Bookmark className="w-7 h-7 text-violet-600" />
        <h1 className="font-display text-3xl font-bold">Saved Profiles</h1>
      </div>
      <p className="text-slate-500 mb-8">People you've bookmarked to reach out to later.</p>

      {loading ? (
        <div className="py-20 flex justify-center"><Spinner className="w-10 h-10" /></div>
      ) : bookmarks.length === 0 ? (
        <Card className="p-10 text-center text-slate-400">No bookmarks yet. Save profiles you like while browsing!</Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bookmarks.map((u, i) => (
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
                    <Pill key={s._id} color="violet">{s.skill?.skillName}</Pill>
                  ))}
                </div>
                <div className="mt-auto flex gap-2">
                  <Link to={`/users/${u._id}`} className="flex-1"><Button size="sm" className="w-full">View</Button></Link>
                  <Button size="sm" variant="ghost" onClick={() => removeBookmark(u._id)}>Remove</Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
