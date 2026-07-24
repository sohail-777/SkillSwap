const express = require("express");
const router = express.Router();
const { getDashboard, getLeaderboard, getAllBadges } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getDashboard);
router.get("/leaderboard", getLeaderboard);
router.get("/badges", getAllBadges);

module.exports = router;
