import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Menu, X, Repeat, LogOut, User, LayoutDashboard, Search, Bookmark, MessageCircle, Trophy, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import { Avatar, Pill } from "../ui/UI";

const navLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/search", label: "Find Partners", icon: Search },
  { to: "/matches", label: "Matches", icon: Repeat },
  { to: "/swaps", label: "Swap Requests", icon: Repeat },
  { to: "/chat", label: "Chat", icon: MessageCircle },
  { to: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const { unreadCount, notifications, markAllRead, fetchNotifications } = useNotifications() || {};
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 glass shadow-soft">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="w-9 h-9 rounded-xl bg-swap-gradient flex items-center justify-center shadow-glow"
            >
              <Repeat className="w-5 h-5 text-white" />
            </motion.div>
            <span className="font-display font-bold text-xl text-gradient">SkillSwap</span>
          </Link>

          {user && (
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      isActive ? "bg-violet-100 text-violet-700" : "text-slate-600 hover:bg-violet-50 hover:text-violet-700"
                    }`
                  }
                >
                  <link.icon className="w-4 h-4" />
                  {link.label}
                </NavLink>
              ))}
              {user.role === "admin" && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      isActive ? "bg-magenta-100 text-magenta-700" : "text-magenta-600 hover:bg-magenta-50"
                    }`
                  }
                >
                  <ShieldCheck className="w-4 h-4" /> Admin
                </NavLink>
              )}
            </nav>
          )}

          <div className="flex items-center gap-3">
            {user ? (
              <>
                <div className="relative">
                  <button
                    onClick={() => {
                      setBellOpen((v) => !v);
                      fetchNotifications && fetchNotifications();
                    }}
                    className="relative p-2 rounded-xl hover:bg-violet-100 transition-colors"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5 text-violet-700" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-magenta-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </span>
                    )}
                  </button>
                  <AnimatePresence>
                    {bellOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto scrollbar-thin bg-white rounded-2xl shadow-xl border border-violet-100 p-2"
                      >
                        <div className="flex items-center justify-between px-2 py-1">
                          <p className="font-bold text-sm">Notifications</p>
                          <button onClick={markAllRead} className="text-xs text-violet-600 font-semibold hover:underline">
                            Mark all read
                          </button>
                        </div>
                        {(notifications || []).length === 0 && (
                          <p className="text-sm text-slate-400 px-2 py-4 text-center">No notifications yet</p>
                        )}
                        {(notifications || []).slice(0, 10).map((n) => (
                          <div
                            key={n._id}
                            className={`px-3 py-2 rounded-xl text-sm mb-1 ${n.status === "unread" ? "bg-violet-50" : ""}`}
                          >
                            <p className="font-semibold text-slate-700">{n.title}</p>
                            <p className="text-slate-500 text-xs">{n.message}</p>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <Link to="/profile" className="flex items-center gap-2">
                  <Avatar src={user.profileImage} name={user.name} size="w-9 h-9" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="hidden sm:flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-magenta-600 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
                <button className="lg:hidden p-2" onClick={() => setMobileOpen((v) => !v)}>
                  {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50 rounded-xl">
                  Login
                </Link>
                <Link to="/register" className="px-4 py-2 text-sm font-bold text-white bg-swap-gradient rounded-xl shadow-glow hover:brightness-110">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {user && mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-violet-100 bg-white"
          >
            <div className="px-4 py-3 flex flex-col gap-1">
              {[...navLinks, ...(user.role === "admin" ? [{ to: "/admin", label: "Admin Panel", icon: ShieldCheck }] : [])].map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                      isActive ? "bg-violet-100 text-violet-700" : "text-slate-600"
                    }`
                  }
                >
                  <link.icon className="w-4 h-4" /> {link.label}
                </NavLink>
              ))}
              <button onClick={handleLogout} className="px-3 py-2.5 rounded-xl text-sm font-semibold text-magenta-600 flex items-center gap-2 text-left">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
