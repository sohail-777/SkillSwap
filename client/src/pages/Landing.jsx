import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Repeat, Users, Sparkles, Calendar, TrendingUp, Award, ArrowRight,
  Code2, Palette, Mic2, Camera, ChefHat,
} from "lucide-react";
import BlobBackground from "../components/common/BlobBackground";
import { Card, Pill, StarRating, Avatar } from "../components/ui/UI";

const steps = [
  { title: "Create your profile", desc: "Tell us who you are — college, city, availability, and links." },
  { title: "List what you know", desc: "Add your skills with experience level and certificates." },
  { title: "Pick what you want to learn", desc: "Choose your learning goals so we know what to match you with." },
  { title: "Get matched instantly", desc: "Our matching engine finds people whose skills complete yours." },
  { title: "Swap, learn, grow", desc: "Chat, schedule sessions, track progress, and earn badges." },
];

const floatingSkills = [
  { icon: Code2, label: "Python", color: "bg-violet-500", top: "10%", left: "8%" },
  { icon: Palette, label: "UI Design", color: "bg-magenta-500", top: "18%", right: "10%" },
  { icon: Mic2, label: "Public Speaking", color: "bg-sunny-500", bottom: "22%", left: "6%" },
  { icon: Camera, label: "Photography", color: "bg-mint-500", bottom: "12%", right: "14%" },
  { icon: ChefHat, label: "Cooking", color: "bg-sky-500", top: "48%", left: "2%" },
];

const Landing = () => {
  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative min-h-[92vh] flex items-center pt-10">
        <BlobBackground variant="rich" />

        {floatingSkills.map((s, i) => (
          <motion.div
            key={s.label}
            className={`hidden lg:flex absolute items-center gap-2 ${s.color} text-white px-4 py-2.5 rounded-2xl shadow-glow font-semibold text-sm`}
            style={{ top: s.top, left: s.left, right: s.right, bottom: s.bottom }}
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}
          >
            <s.icon className="w-4 h-4" /> {s.label}
          </motion.div>
        ))}

        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Pill color="magenta" className="mb-6">✨ No money. Just knowledge exchanged.</Pill>
            <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-extrabold leading-[1.05] mb-6">
              Teach what you <span className="text-gradient">know.</span><br />
              Learn what you <span className="text-gradient">love.</span>
            </h1>
            <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-10">
              SkillSwap matches people who have complementary skills — Alice teaches Python,
              Bob teaches Design. Everybody learns, nobody pays.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link to="/register" className="group px-8 py-4 bg-swap-gradient text-white font-bold rounded-2xl shadow-glow hover:shadow-xl hover:-translate-y-1 transition-all flex items-center gap-2">
                Start Swapping Free <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/login" className="px-8 py-4 bg-white text-violet-700 font-bold rounded-2xl border-2 border-violet-200 hover:border-violet-400 shadow-soft transition-all">
                I already have an account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* MATCH DEMO */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-3">See a match happen</h2>
          <p className="text-slate-500">The core idea, in one screenshot-worthy moment.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6 items-center">
          <Card className="p-6" hover>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name="Alice Johnson" size="w-14 h-14" />
              <div>
                <p className="font-bold">Alice</p>
                <StarRating rating={4.7} size={14} />
              </div>
            </div>
            <p className="text-sm text-slate-500 mb-1">Knows</p>
            <Pill color="violet">Python — Advanced</Pill>
            <p className="text-sm text-slate-500 mt-3 mb-1">Wants to learn</p>
            <Pill color="magenta">UI Design</Pill>
          </Card>

          <div className="flex flex-col items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              className="w-20 h-20 rounded-full bg-swap-gradient flex items-center justify-center shadow-glow"
            >
              <Repeat className="w-9 h-9 text-white" />
            </motion.div>
            <Pill color="sunny" className="text-base px-4 py-1.5">98% Match</Pill>
          </div>

          <Card className="p-6" hover>
            <div className="flex items-center gap-3 mb-4">
              <Avatar name="Bob Williams" size="w-14 h-14" />
              <div>
                <p className="font-bold">Bob</p>
                <StarRating rating={4.9} size={14} />
              </div>
            </div>
            <p className="text-sm text-slate-500 mb-1">Knows</p>
            <Pill color="magenta">UI Design — Expert</Pill>
            <p className="text-sm text-slate-500 mt-3 mb-1">Wants to learn</p>
            <Pill color="violet">Python</Pill>
          </Card>
        </div>
      </section>

      {/* STEPS */}
      <section className="bg-gradient-to-b from-violet-50/60 to-transparent py-24">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-14">How it works</h2>
          <div className="relative border-l-4 border-violet-200 ml-4 sm:ml-8">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="relative pl-10 pb-12 last:pb-0"
              >
                <span className="absolute -left-[22px] top-0 w-10 h-10 rounded-full bg-swap-gradient text-white font-bold flex items-center justify-center shadow-glow text-sm">
                  {i + 1}
                </span>
                <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                <p className="text-slate-500">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-center mb-14">Everything you need to learn together</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Sparkles, title: "Smart Matching", desc: "City, availability, skill-level & language aware scoring.", color: "from-violet-500 to-violet-700" },
            { icon: Calendar, title: "Session Scheduling", desc: "Book online or offline sessions with reminders.", color: "from-magenta-500 to-magenta-700" },
            { icon: TrendingUp, title: "Progress Tracking", desc: "Track homework, remarks & completion per skill.", color: "from-sunny-500 to-sunny-700" },
            { icon: Award, title: "Badges & Leaderboard", desc: "Earn badges and climb the community leaderboard.", color: "from-mint-500 to-mint-700" },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="p-6 h-full">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-md`}>
                  <f.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-sm text-slate-500">{f.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <div className="relative rounded-5xl bg-swap-gradient p-12 sm:p-16 text-center overflow-hidden shadow-glow">
          <Users className="w-16 h-16 text-white/30 absolute top-6 left-6" />
          <Repeat className="w-20 h-20 text-white/20 absolute bottom-4 right-8" />
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">Your next skill is one swap away</h2>
          <p className="text-white/90 mb-8 max-w-xl mx-auto">Join a growing community trading knowledge instead of money.</p>
          <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-white text-violet-700 font-bold rounded-2xl shadow-xl hover:-translate-y-1 transition-all">
            Create your free profile <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
