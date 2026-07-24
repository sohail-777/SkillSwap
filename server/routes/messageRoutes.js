const express = require("express");
const router = express.Router();
const { getConversation, sendMessage, getChatList } = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getChatList);
router.post("/", protect, sendMessage);
router.get("/:userId", protect, getConversation);

module.exports = router;
