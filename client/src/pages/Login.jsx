import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Mail, Lock, LogIn, Eye, EyeOff, Repeat } from "lucide-react";
import BlobBackground from "../components/common/BlobBackground";
import { Button } from "../components/ui/UI";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, password) => setForm({ email, password });

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center px-6 py-16">
      <BlobBackground />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-4xl shadow-glow p-8 sm:p-10 border border-violet-100"
      >
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-swap-gradient flex items-center justify-center shadow-glow">
            <Repeat className="w-7 h-7 text-white" />
          </div>
        </div>
        <h1 className="font-display text-3xl font-bold text-center mb-1">Welcome back</h1>
        <p className="text-center text-slate-500 mb-8">Log in to keep swapping skills</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-600 mb-1 block">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors"
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-600 mb-1 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type={showPass ? "text" : "password"}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-11 pr-11 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors"
              />
              <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full mt-2">
            <LogIn className="w-5 h-5" /> {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="mt-6 p-4 bg-violet-50 rounded-2xl">
          <p className="text-xs font-bold text-violet-700 mb-2">Quick demo logins</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => fillDemo("alice@skillswap.com", "Alice@123")} className="text-xs px-3 py-1.5 bg-white rounded-full font-semibold text-violet-600 border border-violet-200 hover:bg-violet-100">Alice</button>
            <button onClick={() => fillDemo("bob@skillswap.com", "Bob@123")} className="text-xs px-3 py-1.5 bg-white rounded-full font-semibold text-violet-600 border border-violet-200 hover:bg-violet-100">Bob</button>
            <button onClick={() => fillDemo("admin@skillswap.com", "Admin@123")} className="text-xs px-3 py-1.5 bg-white rounded-full font-semibold text-magenta-600 border border-magenta-200 hover:bg-magenta-100">Admin</button>
          </div>
        </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          New here?{" "}
          <Link to="/register" className="text-violet-700 font-bold hover:underline">Create an account</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
