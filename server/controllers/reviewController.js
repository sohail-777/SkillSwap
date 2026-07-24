const asyncHandler = require("express-async-handler");
const Review = require("../models/Review");
const User = require("../models/User");
const Session = require("../models/Session");
const Notification = require("../models/Notification");
const { evaluateBadges } = require("../utils/badgeEngine");

// @desc  Submit a review after a session (Module 15)
// @route POST /api/reviews
const createReview = asyncHandler(async (req, res) => {
  const { sessionId, revieweeId, rating, comment } = req.body;

  const session = await Session.findById(sessionId);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  const existing = await Review.findOne({ session: sessionId, reviewer: req.user._id, reviewee: revieweeId });
  if (existing) {
    res.status(400);
    throw new Error("You have already reviewed this session");
  }

  const review = await Review.create({
    session: sessionId,
    reviewer: req.user._id,
    reviewee: revieweeId,
    rating,
    comment,
  });

  const reviewee = await User.findById(revieweeId);
  const allReviews = await Review.find({ reviewee: revieweeId });
  const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
  reviewee.rating = Math.round(avg * 10) / 10;
  reviewee.totalReviews = allReviews.length;
  await reviewee.save();

  await evaluateBadges(reviewee);

  await Notification.create({
    user: revieweeId,
    title: "New Review Received ⭐",
    message: `${req.user.name} left you a ${rating}-star review.`,
    type: "review",
  });

  res.status(201).json({ success: true, review });
});

// @desc  Get reviews for a user
// @route GET /api/reviews/:userId
const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.userId })
    .populate("reviewer", "name profileImage")
    .sort("-createdAt");
  res.json({ success: true, reviews });
});

module.exports = { createReview, getUserReviews };
