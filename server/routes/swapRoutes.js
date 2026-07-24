const express = require("express");
const router = express.Router();
const { sendSwapRequest, getMySwaps, respondToSwap, cancelSwap } = require("../controllers/swapController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getMySwaps);
router.post("/", protect, sendSwapRequest);
router.put("/:id/respond", protect, respondToSwap);
router.delete("/:id", protect, cancelSwap);

module.exports = router;
