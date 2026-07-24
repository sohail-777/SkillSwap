const BlobBackground = ({ variant = "default" }) => {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden -z-10">
      <div className="absolute inset-0 bg-hero-mesh" />
      <div className="absolute -top-20 -left-20 w-96 h-96 bg-violet-300/40 rounded-full blur-3xl animate-blob" />
      <div className="absolute top-40 -right-10 w-80 h-80 bg-magenta-300/40 rounded-full blur-3xl animate-blob [animation-delay:3s]" />
      <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-sunny-300/40 rounded-full blur-3xl animate-blob [animation-delay:6s]" />
      {variant === "rich" && (
        <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-mint-300/30 rounded-full blur-3xl animate-blob [animation-delay:2s]" />
      )}
    </div>
  );
};

export default BlobBackground;
