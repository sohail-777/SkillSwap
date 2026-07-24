const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const Review = require("../models/Review");

// @desc  Update profile (Module 2)
// @route PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = [
    "name", "bio", "college", "occupation", "experience", "languages",
    "availability", "location", "city", "phone", "github", "linkedin", "portfolio",
  ];

  const user = await User.findById(req.user._id);
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (req.file) {
    user.profileImage = `/uploads/${req.file.filename}`;
  }

  await user.save();
  res.json({ success: true, message: "Profile updated successfully", user: user.toSafeObject() });
});

// @desc  Get public profile view (Module 7)
// @route GET /api/users/:id
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)
    .populate("skillsToTeach.skill")
    .populate("skillsToLearn.skill")
    .populate("badges");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  const reviews = await Review.find({ reviewee: user._id })
    .populate("reviewer", "name profileImage")
    .sort("-createdAt");

  res.json({ success: true, user, reviews });
});

// @desc  Search users by skill/city/rating etc (Module 6)
// @route GET /api/users/search
const searchUsers = asyncHandler(async (req, res) => {
  const { skill, city, level, mode, rating, language, q, page = 1, limit = 12 } = req.query;

  const filter = { role: "user", status: "active" };
  if (city) filter.city = new RegExp(city, "i");
  if (rating) filter.rating = { $gte: Number(rating) };
  if (language) filter.languages = { $in: [new RegExp(language, "i")] };
  if (mode) filter.availability = new RegExp(mode, "i");
  if (q) filter.$text = { $search: q };

  let query = User.find(filter)
    .populate({
      path: "skillsToTeach.skill",
      match: skill ? { skillName: new RegExp(skill, "i") } : {},
    })
    .select("-password")
    .sort("-rating -totalSwaps")
    .skip((page - 1) * limit)
    .limit(Number(limit));

  let users = await query;

  if (skill) {
    users = users.filter((u) => u.skillsToTeach.some((s) => s.skill));
  }
  if (level) {
    users = users.filter((u) => u.skillsToTeach.some((s) => s.level === level));
  }

  const total = await User.countDocuments(filter);

  res.json({ success: true, users, total, page: Number(page) });
});

// @desc  Bookmark a user (Module 17)
// @route POST /api/users/bookmark/:id
const toggleBookmarkUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const targetId = req.params.id;

  const idx = user.bookmarkedUsers.findIndex((id) => id.toString() === targetId);
  let bookmarked;
  if (idx > -1) {
    user.bookmarkedUsers.splice(idx, 1);
    bookmarked = false;
  } else {
    user.bookmarkedUsers.push(targetId);
    bookmarked = true;
  }
  await user.save();
  res.json({ success: true, bookmarked });
});

// @desc  Get bookmarked users
// @route GET /api/users/bookmarks
const getBookmarks = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "bookmarkedUsers",
    select: "-password",
    populate: { path: "skillsToTeach.skill" },
  });
  res.json({ success: true, bookmarks: user.bookmarkedUsers, recentSearches: user.recentSearches });
});

// @desc  Save a recent search term
// @route POST /api/users/recent-search
const saveRecentSearch = asyncHandler(async (req, res) => {
  const { term } = req.body;
  if (!term) return res.json({ success: true });
  const user = await User.findById(req.user._id);
  user.recentSearches = [term, ...user.recentSearches.filter((t) => t !== term)].slice(0, 10);
  await user.save();
  res.json({ success: true, recentSearches: user.recentSearches });
});

module.exports = {
  updateProfile,
  getUserProfile,
  searchUsers,
  toggleBookmarkUser,
  getBookmarks,
  saveRecentSearch,
};
