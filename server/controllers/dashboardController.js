const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Session = require("../models/Session");
const SwapRequest = require("../models/SwapRequest");
const Badge = require("../models/Badge");

// @desc  Learning dashboard summary (Module 12)
// @route GET /api/dashboard
const getDashboard = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate("badges");

  const mySwaps = await SwapRequest.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  }).select("_id");
  const swapIds = mySwaps.map((s) => s._id);

  const sessions = await Session.find({ swap: { $in: swapIds } }).populate({
    path: "swap",
    populate: [{ path: "sender", select: "name" }, { path: "receiver", select: "name" }, { path: "teachSkill" }, { path: "learnSkill" }],
  });

  const upcoming = sessions.filter((s) => s.status === "scheduled").sort((a, b) => new Date(a.date) - new Date(b.date));
  const completed = sessions.filter((s) => s.status === "completed");

  const pendingRequests = await SwapRequest.countDocuments({ receiver: req.user._id, status: "pending" });

  // Monthly learning hours (last 6 months) — aggregated from completed sessions
  const monthlyData = {};
  completed.forEach((s) => {
    const month = new Date(s.date).toLocaleString("default", { month: "short" });
    monthlyData[month] = (monthlyData[month] || 0) + (s.duration || 60) / 60;
  });

  res.json({
    success: true,
    stats: {
      upcomingSessions: upcoming.length,
      completedSessions: completed.length,
      hoursLearned: Math.round(user.hoursLearned * 10) / 10,
      hoursTaught: Math.round(user.hoursTaught * 10) / 10,
      streak: user.streak,
      badges: user.badges,
      pendingRequests,
      totalSwaps: user.totalSwaps,
      rating: user.rating,
    },
    upcoming: upcoming.slice(0, 5),
    monthlyData,
  });
});

// @desc  Leaderboard (Module 16)
// @route GET /api/dashboard/leaderboard
const getLeaderboard = asyncHandler(async (req, res) => {
  const topTeachers = await User.find({ role: "user" }).sort("-hoursTaught").limit(10).select("name profileImage hoursTaught rating city");
  const topLearners = await User.find({ role: "user" }).sort("-hoursLearned").limit(10).select("name profileImage hoursLearned rating city");
  const mostActive = await User.find({ role: "user" }).sort("-totalSwaps").limit(10).select("name profileImage totalSwaps rating city");

  res.json({ success: true, topTeachers, topLearners, mostActive });
});

// @desc  All badges list
// @route GET /api/dashboard/badges
const getAllBadges = asyncHandler(async (req, res) => {
  const badges = await Badge.find().sort("badgeName");
  res.json({ success: true, badges });
});

module.exports = { getDashboard, getLeaderboard, getAllBadges };
