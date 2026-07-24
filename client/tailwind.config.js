/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Baloo 2'", "cursive"],
        body: ["'Inter'", "sans-serif"],
      },
      colors: {
        violet: {
          50: "#F5F3FF", 100: "#EDE9FE", 200: "#DDD6FE", 300: "#C4B5FD",
          400: "#A78BFA", 500: "#8B5CF6", 600: "#7C3AED", 700: "#6D28D9",
          800: "#5B21B6", 900: "#4C1D95",
        },
        magenta: {
          50: "#FDF2F8", 100: "#FCE7F3", 200: "#FBCFE8", 300: "#F9A8D4",
          400: "#F472B6", 500: "#EC4899", 600: "#DB2777", 700: "#BE185D",
          800: "#9D174D", 900: "#831843",
        },
        sunny: {
          50: "#FFFBEB", 100: "#FEF3C7", 200: "#FDE68A", 300: "#FCD34D",
          400: "#FBBF24", 500: "#F59E0B", 600: "#D97706", 700: "#B45309",
        },
        mint: {
          50: "#ECFDF5", 100: "#D1FAE5", 200: "#A7F3D0", 300: "#6EE7B7",
          400: "#34D399", 500: "#10B981", 600: "#059669", 700: "#047857",
        },
        sky: {
          50: "#F0F9FF", 100: "#E0F2FE", 200: "#BAE6FD", 300: "#7DD3FC",
          400: "#38BDF8", 500: "#0EA5E9", 600: "#0284C7",
        },
      },
      backgroundImage: {
        "hero-mesh":
          "radial-gradient(at 10% 10%, rgba(139,92,246,0.35) 0px, transparent 50%), radial-gradient(at 90% 15%, rgba(236,72,153,0.30) 0px, transparent 50%), radial-gradient(at 50% 85%, rgba(16,185,129,0.30) 0px, transparent 50%), radial-gradient(at 90% 90%, rgba(245,158,11,0.25) 0px, transparent 50%)",
        "swap-gradient": "linear-gradient(135deg, #7C3AED 0%, #EC4899 50%, #F59E0B 100%)",
        "card-gradient": "linear-gradient(135deg, #ffffff 0%, #FAF5FF 100%)",
      },
      boxShadow: {
        glow: "0 8px 30px -8px rgba(124,58,237,0.45)",
        "glow-pink": "0 8px 30px -8px rgba(236,72,153,0.45)",
        "glow-mint": "0 8px 30px -8px rgba(16,185,129,0.45)",
        soft: "0 4px 24px rgba(99, 42, 189, 0.08)",
      },
      animation: {
        blob: "blob 12s infinite",
        float: "float 6s ease-in-out infinite",
        "spin-slow": "spin 8s linear infinite",
      },
      keyframes: {
        blob: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -40px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.95)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};
