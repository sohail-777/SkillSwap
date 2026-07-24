const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Skill = require("../models/Skill");
const Category = require("../models/Category");
const SwapRequest = require("../models/SwapRequest");
const Session = require("../models/Session");
const Review = require("../models/Review");
const Badge = require("../models/Badge");
const Announcement = require("../models/Announcement");
const Notification = require("../models/Notification");

// @desc  Admin dashboard statistics (Module 18)
// @route GET /api/admin/stats
const getStats = asyncHandler(async (req, res) => {
  const totalUsers = await User.countDocuments({ role: "user" });
  const activeUsers = await User.countDocuments({ role: "user", status: "active" });
  const blockedUsers = await User.countDocuments({ role: "user", status: "blocked" });
  const totalSwaps = await SwapRequest.countDocuments();
  const completedSwaps = await SwapRequest.countDocuments({ status: "completed" });
  const totalSessions = await Session.countDocuments();
  const totalSkills = await Skill.countDocuments();
  const totalReviews = await Review.countDocuments();

  const popularSkillsAgg = await User.aggregate([
    { $unwind: "$skillsToTeach" },
    { $group: { _id: "$skillsToTeach.skill", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 6 },
    { $lookup: { from: "skills", localField: "_id", foreignField: "_id", as: "skill" } },
    { $unwind: "$skill" },
    { $project: { _id: 0, name: "$skill.skillName", count: 1 } },
  ]);

  const topTeachers = await User.find({ role: "user" }).sort("-hoursTaught").limit(5).select("name hoursTaught profileImage");
  const topLearners = await User.find({ role: "user" }).sort("-hoursLearned").limit(5).select("name hoursLearned profileImage");

  // signups per month (last 6 entries by createdAt)
  const signupTrend = await User.aggregate([
    { $match: { role: "user" } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $limit: 12 },
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      activeUsers,
      blockedUsers,
      totalSwaps,
      completedSwaps,
      totalSessions,
      totalSkills,
      totalReviews,
    },
    popularSkills: popularSkillsAgg,
    topTeachers,
    topLearners,
    signupTrend,
  });
});

// @desc  Get all users (with filters)
// @route GET /api/admin/users
const getAllUsers = asyncHandler(async (req, res) => {
  const { status, q, page = 1, limit = 20 } = req.query;
  const filter = { role: "user" };
  if (status) filter.status = status;
  if (q) filter.$or = [{ name: new RegExp(q, "i") }, { email: new RegExp(q, "i") }];

  const users = await User.find(filter)
    .select("-password")
    .sort("-createdAt")
    .skip((page - 1) * limit)
    .limit(Number(limit));
  const total = await User.countDocuments(filter);

  res.json({ success: true, users, total });
});

// @desc  Update user status (block/unblock) or role
// @route PUT /api/admin/users/:id
const updateUserStatus = asyncHandler(async (req, res) => {
  const { status, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }
  if (status) user.status = status;
  if (role) user.role = role;
  await user.save();

  if (status) {
    await Notification.create({
      user: user._id,
      title: "Account Status Updated",
      message: `Your account status has been changed to: ${status}`,
      type: "info",
    });
  }

  res.json({ success: true, user: user.toSafeObject() });
});

// @desc  Delete a user
// @route DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted" });
});

// @desc  Manage skills — create/approve
// @route POST /api/admin/skills
const createSkillAdmin = asyncHandler(async (req, res) => {
  const { skillName, category, description, icon } = req.body;
  const skill = await Skill.create({ skillName, category, description, icon, isApproved: true, createdBy: req.user._id });
  res.status(201).json({ success: true, skill });
});

// @desc  Delete a skill
// @route DELETE /api/admin/skills/:id
const deleteSkill = asyncHandler(async (req, res) => {
  await Skill.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Skill deleted" });
});

// @desc  Manage categories
// @route POST /api/admin/categories
const createCategory = asyncHandler(async (req, res) => {
  const { name, color, icon } = req.body;
  const category = await Category.create({ name, color, icon });
  res.status(201).json({ success: true, category });
});

const deleteCategory = asyncHandler(async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Category deleted" });
});

// @desc  Get all swap requests / sessions for oversight
// @route GET /api/admin/swaps
const getAllSwaps = asyncHandler(async (req, res) => {
  const swaps = await SwapRequest.find()
    .populate("sender", "name email")
    .populate("receiver", "name email")
    .populate("teachSkill learnSkill")
    .sort("-createdAt")
    .limit(100);
  res.json({ success: true, swaps });
});

const getAllSessions = asyncHandler(async (req, res) => {
  const sessions = await Session.find()
    .populate({ path: "swap", populate: [{ path: "sender", select: "name" }, { path: "receiver", select: "name" }] })
    .sort("-createdAt")
    .limit(100);
  res.json({ success: true, sessions });
});

// @desc  Manage reviews (moderate/reported)
// @route GET /api/admin/reviews
const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate("reviewer", "name")
    .populate("reviewee", "name")
    .sort("-createdAt")
    .limit(100);
  res.json({ success: true, reviews });
});

const deleteReview = asyncHandler(async (req, res) => {
  await Review.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Review removed" });
});

// @desc  Manage badges
// @route POST /api/admin/badges
const createBadge = asyncHandler(async (req, res) => {
  const { badgeName, description, icon, criteria } = req.body;
  const badge = await Badge.create({ badgeName, description, icon, criteria });
  res.status(201).json({ success: true, badge });
});

const deleteBadge = asyncHandler(async (req, res) => {
  await Badge.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Badge deleted" });
});

// @desc  Manage announcements
// @route POST /api/admin/announcements
const createAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, audience } = req.body;
  const announcement = await Announcement.create({ title, message, audience, createdBy: req.user._id });

  const filter = { role: "user" };
  const users = await User.find(filter).select("_id");
  await Notification.insertMany(
    users.map((u) => ({ user: u._id, title: `📢 ${title}`, message, type: "info" }))
  );

  res.status(201).json({ success: true, announcement });
});

const getAnnouncements = asyncHandler(async (req, res) => {
  const announcements = await Announcement.find().sort("-createdAt");
  res.json({ success: true, announcements });
});

const deleteAnnouncement = asyncHandler(async (req, res) => {
  await Announcement.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "Announcement deleted" });
});

module.exports = {
  getStats,
  getAllUsers,
  updateUserStatus,
  deleteUser,
  createSkillAdmin,
  deleteSkill,
  createCategory,
  deleteCategory,
  getAllSwaps,
  getAllSessions,
  getAllReviews,
  deleteReview,
  createBadge,
  deleteBadge,
  createAnnouncement,
  getAnnouncements,
  deleteAnnouncement,
};
