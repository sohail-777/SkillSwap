import { NavLink, Outlet } from "react-router-dom";
import { LayoutDashboard, Users, BookOpen, Repeat, Star, Award, Megaphone, ShieldCheck } from "lucide-react";

const links = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/skills", label: "Skills & Categories", icon: BookOpen },
  { to: "/admin/swaps", label: "Swaps & Sessions", icon: Repeat },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/badges", label: "Badges", icon: Award },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

const AdminLayout = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-2 mb-8">
        <ShieldCheck className="w-7 h-7 text-magenta-600" />
        <h1 className="font-display text-3xl font-bold">Admin Panel</h1>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="lg:sticky lg:top-20 h-fit">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto scrollbar-thin bg-white rounded-3xl p-3 border border-violet-100 shadow-soft">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-2xl font-semibold text-sm flex items-center gap-2 whitespace-nowrap transition-colors ${
                    isActive ? "bg-magenta-100 text-magenta-700" : "text-slate-500 hover:bg-violet-50"
                  }`
                }
              >
                <l.icon className="w-4 h-4" /> {l.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div>
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
