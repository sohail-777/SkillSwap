import { Link } from "react-router-dom";
import { Repeat, Github, Linkedin, Twitter } from "lucide-react";

const Footer = () => (
  <footer className="bg-violet-950 text-violet-200 mt-24">
    <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-swap-gradient flex items-center justify-center">
            <Repeat className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-lg text-white">SkillSwap</span>
        </div>
        <p className="text-sm text-violet-300">Trade skills, not money. A marketplace built on knowledge exchange.</p>
      </div>
      <div>
        <p className="font-bold text-white mb-3 text-sm">Platform</p>
        <ul className="space-y-2 text-sm text-violet-300">
          <li><Link to="/search" className="hover:text-white">Find Partners</Link></li>
          <li><Link to="/leaderboard" className="hover:text-white">Leaderboard</Link></li>
          <li><Link to="/dashboard" className="hover:text-white">Dashboard</Link></li>
        </ul>
      </div>
      <div>
        <p className="font-bold text-white mb-3 text-sm">Company</p>
        <ul className="space-y-2 text-sm text-violet-300">
          <li><span className="hover:text-white cursor-default">About</span></li>
          <li><span className="hover:text-white cursor-default">Careers</span></li>
          <li><span className="hover:text-white cursor-default">Contact</span></li>
        </ul>
      </div>
      <div>
        <p className="font-bold text-white mb-3 text-sm">Follow us</p>
        <div className="flex gap-3">
          <span className="w-9 h-9 rounded-full bg-violet-800 flex items-center justify-center hover:bg-magenta-600 cursor-pointer transition-colors"><Github className="w-4 h-4" /></span>
          <span className="w-9 h-9 rounded-full bg-violet-800 flex items-center justify-center hover:bg-magenta-600 cursor-pointer transition-colors"><Linkedin className="w-4 h-4" /></span>
          <span className="w-9 h-9 rounded-full bg-violet-800 flex items-center justify-center hover:bg-magenta-600 cursor-pointer transition-colors"><Twitter className="w-4 h-4" /></span>
        </div>
      </div>
    </div>
    <div className="border-t border-violet-800 py-5 text-center text-xs text-violet-400">
      © {new Date().getFullYear()} SkillSwap Marketplace. Built with MongoDB, Express, React & Node.
    </div>
  </footer>
);

export default Footer;
