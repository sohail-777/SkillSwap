import { Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./Navbar";
import Footer from "./Footer";

const Layout = () => (
  <div className="min-h-screen flex flex-col">
    <Toaster
      position="top-right"
      toastOptions={{
        style: { borderRadius: "16px", fontWeight: 600, fontSize: "14px" },
        success: { iconTheme: { primary: "#10B981", secondary: "#fff" } },
        error: { iconTheme: { primary: "#EC4899", secondary: "#fff" } },
      }}
    />
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default Layout;
