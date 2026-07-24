import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { User, Mail, Lock, Phone, MapPin, GraduationCap, Briefcase, UserPlus, Repeat } from "lucide-react";
import BlobBackground from "../components/common/BlobBackground";
import { Button } from "../components/ui/UI";
import { useAuth } from "../context/AuthContext";

const fields = [
  { name: "name", label: "Full Name", icon: User, type: "text" },
  { name: "email", label: "Email", icon: Mail, type: "email" },
  { name: "password", label: "Password", icon: Lock, type: "password" },
  { name: "phone", label: "Phone", icon: Phone, type: "text" },
  { name: "city", label: "City", icon: MapPin, type: "text" },
  { name: "college", label: "College", icon: GraduationCap, type: "text" },
  { name: "occupation", label: "Occupation", icon: Briefcase, type: "text" },
];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "", city: "", college: "", occupation: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created! Welcome to SkillSwap 🎉");
      navigate("/skills");
    } catch (err) {
      toast.error(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[90vh] flex items-center justify-center px-6 py-16">
      <BlobBackground variant="rich" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-4xl shadow-glow p-8 sm:p-10 border border-violet-100"
      >
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-swap-gradient flex items-center justify-center shadow-glow">
            <Repeat className="w-7 h-7 text-white" />
          </div>
        </div>
        <h1 className="font-display text-3xl font-bold text-center mb-1">Join SkillSwap</h1>
        <p className="text-center text-slate-500 mb-8">Create your profile and start trading skills</p>

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.name} className={f.name === "email" || f.name === "password" ? "sm:col-span-2" : ""}>
              <label className="text-sm font-semibold text-slate-600 mb-1 block">{f.label}</label>
              <div className="relative">
                <f.icon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type={f.type}
                  required={["name", "email", "password"].includes(f.name)}
                  value={form[f.name]}
                  onChange={(e) => handleChange(f.name, e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-2xl border-2 border-violet-100 focus:border-violet-400 outline-none transition-colors"
                  placeholder={f.label}
                />
              </div>
            </div>
          ))}

          <Button type="submit" disabled={loading} className="sm:col-span-2 mt-2">
            <UserPlus className="w-5 h-5" /> {loading ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-violet-700 font-bold hover:underline">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
