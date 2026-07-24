import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import api from "../../services/api";
import { Card, Spinner, StarRating } from "../../components/ui/UI";

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await api.get("/admin/reviews");
    setReviews(data.reviews);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm("Remove this review?")) return;
    await api.delete(`/admin/reviews/${id}`);
    toast.success("Review removed");
    load();
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner /></div>;

  return (
    <div className="space-y-4">
      {reviews.length === 0 && <Card className="p-10 text-center text-slate-400">No reviews yet.</Card>}
      {reviews.map((r) => (
        <Card key={r._id} className="p-5 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-bold text-sm">{r.reviewer?.name}</p>
              <span className="text-slate-300">→</span>
              <p className="font-bold text-sm">{r.reviewee?.name}</p>
              <StarRating rating={r.rating} size={13} />
            </div>
            <p className="text-sm text-slate-500">{r.comment}</p>
          </div>
          <button onClick={() => remove(r._id)}><Trash2 className="w-4 h-4 text-slate-400 hover:text-magenta-500" /></button>
        </Card>
      ))}
    </div>
  );
};

export default AdminReviews;
