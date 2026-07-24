const express = require("express");
const router = express.Router();
const {
  updateProfile, getUserProfile, searchUsers, toggleBookmarkUser, getBookmarks, saveRecentSearch,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/search", protect, searchUsers);
router.get("/bookmarks", protect, getBookmarks);
router.post("/recent-search", protect, saveRecentSearch);
router.post("/bookmark/:id", protect, toggleBookmarkUser);
router.put("/profile", protect, upload.single("profileImage"), updateProfile);
router.get("/:id", protect, getUserProfile);

module.exports = router;
