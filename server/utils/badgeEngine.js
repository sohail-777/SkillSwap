const Badge = require("../models/Badge");
const Notification = require("../models/Notification");

/**
 * Module 16 — Gamification
 * Evaluates a user's stats and awards badges they've newly earned.
 */
const evaluateBadges = async (user, session) => {
  const earned = [];

  const criteria = [
    { name: "First Swap", check: () => user.totalSwaps >= 1 },
    { name: "10 Sessions", check: () => (user.completedSessions || 0) >= 10 },
    { name: "100 Learning Hours", check: () => user.hoursLearned >= 100 },
    { name: "5-Star Teacher", check: () => user.rating >= 5 && user.totalReviews >= 3 },
    { name: "Top Mentor", check: () => user.hoursTaught >= 50 },
    { name: "Fast Learner", check: () => (user.completedSessions || 0) >= 5 && user.streak >= 5 },
    { name: "Community Helper", check: () => user.totalSwaps >= 5 },
  ];

  for (const c of criteria) {
    if (c.check()) {
      const badge = await Badge.findOne({ badgeName: c.name });
      if (badge && !user.badges.some((b) => b.toString() === badge._id.toString())) {
        user.badges.push(badge._id);
        earned.push(badge);
      }
    }
  }

  if (earned.length > 0) {
    await user.save();
    for (const badge of earned) {
      await Notification.create({
        user: user._id,
        title: "Badge Earned! 🏆",
        message: `You've earned the "${badge.badgeName}" badge.`,
        type: "badge",
      });
    }
  }

  return earned;
};

module.exports = { evaluateBadges };
