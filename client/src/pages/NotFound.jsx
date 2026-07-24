import { Link } from "react-router-dom";
import { Repeat } from "lucide-react";
import { Button } from "../components/ui/UI";
import BlobBackground from "../components/common/BlobBackground";

const NotFound = () => (
  <div className="relative min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
    <BlobBackground />
    <Repeat className="w-16 h-16 text-violet-300 mb-6 animate-spin-slow" />
    <h1 className="font-display text-6xl font-extrabold text-gradient mb-4">404</h1>
    <p className="text-slate-500 mb-8">Looks like this page swapped itself away.</p>
    <Link to="/"><Button>Back to Home</Button></Link>
  </div>
);

export default NotFound;
