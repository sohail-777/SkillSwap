const express = require("express");
const router = express.Router();
const { scheduleSession, getMySessions, updateSession, addResource } = require("../controllers/sessionController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

router.get("/", protect, getMySessions);
router.post("/", protect, scheduleSession);
router.put("/:id", protect, updateSession);
router.post("/:id/resources", protect, upload.single("file"), addResource);

module.exports = router;
