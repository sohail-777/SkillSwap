import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Search, Ban, CheckCircle, Trash2 } from "lucide-react";
import api from "../../services/api";
import { Card, Spinner, Pill, Avatar, Button } from "../../components/ui/UI";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const { data } = await api.get("/admin/users", { params: { q } });
    setUsers(data.users);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleStatus = async (u) => {
    const newStatus = u.status === "active" ? "blocked" : "active";
    await api.put(`/admin/users/${u._id}`, { status: newStatus });
    toast.success(`User ${newStatus}`);
    load();
  };

  const removeUser = async (id) => {
    if (!confirm("Delete this user permanently?")) return;
    await api.delete(`/admin/users/${id}`);
    toast.success("User deleted");
    load();
  };

  return (
    <div>
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none" placeholder="Search by name or email" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} />
        </div>
        <Button onClick={load}>Search</Button>
      </div>

      {loading ? <div className="py-20 flex justify-center"><Spinner /></div> : (
        <Card className="overflow-hidden" hover={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-violet-50 text-slate-500 text-left">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">City</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="border-t border-violet-50">
                    <td className="p-4 flex items-center gap-3">
                      <Avatar src={u.profileImage} name={u.name} size="w-9 h-9" />
                      <div>
                        <p className="font-semibold">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </div>
                    </td>
                    <td className="p-4">{u.city || "—"}</td>
                    <td className="p-4">{u.rating || 0} ⭐</td>
                    <td className="p-4"><Pill color={u.status === "active" ? "mint" : "magenta"}>{u.status}</Pill></td>
                    <td className="p-4 flex gap-2">
                      <button onClick={() => toggleStatus(u)} title={u.status === "active" ? "Block" : "Unblock"} className="p-2 rounded-xl hover:bg-violet-100">
                        {u.status === "active" ? <Ban className="w-4 h-4 text-magenta-500" /> : <CheckCircle className="w-4 h-4 text-mint-500" />}
                      </button>
                      <button onClick={() => removeUser(u._id)} className="p-2 rounded-xl hover:bg-violet-100">
                        <Trash2 className="w-4 h-4 text-slate-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdminUsers;
