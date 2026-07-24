import { Routes, Route } from "react-router-dom";
import Layout from "./components/common/Layout";
import { ProtectedRoute, AdminRoute } from "./components/common/ProtectedRoute";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import PublicProfile from "./pages/PublicProfile";
import MySkills from "./pages/MySkills";
import Matches from "./pages/Matches";
import SearchUsers from "./pages/SearchUsers";
import Swaps from "./pages/Swaps";
import Chat from "./pages/Chat";
import Sessions from "./pages/Sessions";
import Leaderboard from "./pages/Leaderboard";
import Bookmarks from "./pages/Bookmarks";
import NotFound from "./pages/NotFound";

import AdminLayout from "./pages/admin/AdminLayout";
import AdminOverview from "./pages/admin/AdminOverview";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSkills from "./pages/admin/AdminSkills";
import AdminSwaps from "./pages/admin/AdminSwaps";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminBadges from "./pages/admin/AdminBadges";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users/:id" element={<PublicProfile />} />
          <Route path="/skills" element={<MySkills />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/search" element={<SearchUsers />} />
          <Route path="/swaps" element={<Swaps />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/chat/:userId" element={<Chat />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
        </Route>

        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="skills" element={<AdminSkills />} />
            <Route path="swaps" element={<AdminSwaps />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="badges" element={<AdminBadges />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default App;
