const asyncHandler = require("express-async-handler");
const User = require("../models/User");
const { computeMatchScore } = require("../utils/matchEngine");

// @desc  Get recommended skill partners (Module 5)
// @route GET /api/matches
const getMatches = asyncHandler(async (req, res) => {
  const me = await User.findById(req.user._id)
    .populate("skillsToTeach.skill")
    .populate("skillsToLearn.skill");

  if (!me.skillsToTeach.length && !me.skillsToLearn.length) {
    return res.json({
      success: true,
      matches: [],
      message: "Add skills you know and want to learn to get matches",
    });
  }

  const candidates = await User.find({
    _id: { $ne: me._id },
    role: "user",
    status: "active",
  })
    .populate("skillsToTeach.skill")
    .populate("skillsToLearn.skill");

  const results = candidates
    .map((candidate) => {
      const { score, factors, hasMutualSkillMatch } = computeMatchScore(me, candidate);
      return { user: candidate, score, factors, hasMutualSkillMatch };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  res.json({ success: true, matches: results });
});

module.exports = { getMatches };
