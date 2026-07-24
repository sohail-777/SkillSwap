const asyncHandler = require("express-async-handler");
const Skill = require("../models/Skill");
const Category = require("../models/Category");
const User = require("../models/User");

// @desc  Get all skills (optionally by category)
// @route GET /api/skills
const getSkills = asyncHandler(async (req, res) => {
  const { category, q } = req.query;
  const filter = { isApproved: true };
  if (category) filter.category = category;
  if (q) filter.skillName = new RegExp(q, "i");
  const skills = await Skill.find(filter).populate("category").sort("skillName");
  res.json({ success: true, skills });
});

// @desc  Create a new skill (user can add custom skill, auto-approved)
// @route POST /api/skills
const createSkill = asyncHandler(async (req, res) => {
  const { skillName, category, description, icon } = req.body;
  let cat = category;

  if (!cat) {
    let general = await Category.findOne({ name: "General" });
    if (!general) general = await Category.create({ name: "General" });
    cat = general._id;
  }

  let skill = await Skill.findOne({ skillName: new RegExp(`^${skillName}$`, "i") });
  if (!skill) {
    skill = await Skill.create({
      skillName,
      category: cat,
      description,
      icon,
      createdBy: req.user._id,
    });
  }
  res.status(201).json({ success: true, skill });
});

// @desc  Get all categories
// @route GET /api/skills/categories
const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort("name");
  res.json({ success: true, categories });
});

// @desc  Add a skill I know to my profile (Module 3)
// @route POST /api/skills/my-skills
const addMySkill = asyncHandler(async (req, res) => {
  const { skillId, level, experience, certificate } = req.body;
  const user = await User.findById(req.user._id);

  const exists = user.skillsToTeach.find((s) => s.skill.toString() === skillId);
  if (exists) {
    exists.level = level || exists.level;
    exists.experience = experience || exists.experience;
    exists.certificate = certificate || exists.certificate;
  } else {
    user.skillsToTeach.push({ skill: skillId, level, experience, certificate });
  }

  await user.save();
  await user.populate("skillsToTeach.skill");
  res.json({ success: true, skillsToTeach: user.skillsToTeach });
});

// @desc  Remove a skill from my known list
// @route DELETE /api/skills/my-skills/:entryId
const removeMySkill = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.skillsToTeach = user.skillsToTeach.filter((s) => s._id.toString() !== req.params.entryId);
  await user.save();
  res.json({ success: true, skillsToTeach: user.skillsToTeach });
});

// @desc  Add a learning goal (Module 4)
// @route POST /api/skills/learning-goals
const addLearningGoal = asyncHandler(async (req, res) => {
  const { skillId, priority } = req.body;
  const user = await User.findById(req.user._id);

  const exists = user.skillsToLearn.find((s) => s.skill.toString() === skillId);
  if (exists) {
    exists.priority = priority || exists.priority;
  } else {
    user.skillsToLearn.push({ skill: skillId, priority });
  }

  await user.save();
  await user.populate("skillsToLearn.skill");
  res.json({ success: true, skillsToLearn: user.skillsToLearn });
});

// @desc  Remove learning goal
// @route DELETE /api/skills/learning-goals/:entryId
const removeLearningGoal = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.skillsToLearn = user.skillsToLearn.filter((s) => s._id.toString() !== req.params.entryId);
  await user.save();
  res.json({ success: true, skillsToLearn: user.skillsToLearn });
});

module.exports = {
  getSkills,
  createSkill,
  getCategories,
  addMySkill,
  removeMySkill,
  addLearningGoal,
  removeLearningGoal,
};
