const express = require("express");
const router = express.Router();
const { protect, adminOnly } = require("../middleware/authMiddleware");
const admin = require("../controllers/adminController");

router.use(protect, adminOnly);

router.get("/stats", admin.getStats);

router.get("/users", admin.getAllUsers);
router.put("/users/:id", admin.updateUserStatus);
router.delete("/users/:id", admin.deleteUser);

router.post("/skills", admin.createSkillAdmin);
router.delete("/skills/:id", admin.deleteSkill);

router.post("/categories", admin.createCategory);
router.delete("/categories/:id", admin.deleteCategory);

router.get("/swaps", admin.getAllSwaps);
router.get("/sessions", admin.getAllSessions);

router.get("/reviews", admin.getAllReviews);
router.delete("/reviews/:id", admin.deleteReview);

router.post("/badges", admin.createBadge);
router.delete("/badges/:id", admin.deleteBadge);

router.get("/announcements", admin.getAnnouncements);
router.post("/announcements", admin.createAnnouncement);
router.delete("/announcements/:id", admin.deleteAnnouncement);

module.exports = router;
