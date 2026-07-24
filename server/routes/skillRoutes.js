const express = require("express");
const router = express.Router();
const {
  getSkills, createSkill, getCategories, addMySkill, removeMySkill, addLearningGoal, removeLearningGoal,
} = require("../controllers/skillController");
const { protect } = require("../middleware/authMiddleware");

router.get("/categories", getCategories);
router.get("/", getSkills);
router.post("/", protect, createSkill);
router.post("/my-skills", protect, addMySkill);
router.delete("/my-skills/:entryId", protect, removeMySkill);
router.post("/learning-goals", protect, addLearningGoal);
router.delete("/learning-goals/:entryId", protect, removeLearningGoal);

module.exports = router;
