import { motion } from "framer-motion";

export const Button = ({
  children,
  variant = "primary",
  size = "md",
  className = "",
  as: Comp = "button",
  ...props
}) => {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-2xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg",
  };
  const variants = {
    primary: "bg-swap-gradient text-white shadow-glow hover:shadow-xl hover:-translate-y-0.5 hover:brightness-110",
    secondary: "bg-white text-violet-700 border-2 border-violet-200 hover:border-violet-400 hover:bg-violet-50 shadow-soft",
    ghost: "text-violet-700 hover:bg-violet-100",
    danger: "bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-glow-pink hover:brightness-110",
    success: "bg-gradient-to-r from-mint-500 to-emerald-500 text-white shadow-glow-mint hover:brightness-110",
  };

  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      as={Comp}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export const Card = ({ children, className = "", hover = true, ...props }) => (
  <motion.div
    className={`bg-white rounded-4xl border border-violet-100/70 shadow-soft ${hover ? "hover:shadow-glow hover:-translate-y-1" : ""} transition-all duration-300 ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

export const Pill = ({ children, color = "violet", className = "" }) => {
  const colors = {
    violet: "bg-violet-100 text-violet-700",
    magenta: "bg-magenta-100 text-magenta-700",
    sunny: "bg-sunny-100 text-sunny-700",
    mint: "bg-mint-100 text-mint-700",
    sky: "bg-sky-100 text-sky-700",
  };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${colors[color]} ${className}`}>
      {children}
    </span>
  );
};

export const Spinner = ({ className = "w-8 h-8" }) => (
  <div className={`${className} border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin`} />
);

export const StarRating = ({ rating = 0, size = 16 }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={i <= Math.round(rating) ? "#F59E0B" : "#E5E7EB"}
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14l-5-4.87 6.91-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
};

export const Avatar = ({ src, name, size = "w-10 h-10" }) => {
  const initials = name ? name.split(" ").map((n) => n[0]).slice(0, 2).join("") : "?";
  if (src) {
    return <img src={src} alt={name} className={`${size} rounded-full object-cover border-2 border-white shadow-md`} />;
  }
  return (
    <div className={`${size} rounded-full bg-swap-gradient flex items-center justify-center text-white font-bold shadow-md`}>
      {initials}
    </div>
  );
};
