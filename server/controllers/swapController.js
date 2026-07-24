const asyncHandler = require("express-async-handler");
const SwapRequest = require("../models/SwapRequest");
const User = require("../models/User");
const Notification = require("../models/Notification");

// @desc  Send a swap request (Module 8)
// @route POST /api/swaps
const sendSwapRequest = asyncHandler(async (req, res) => {
  const { receiverId, teachSkill, learnSkill, message, preferredTime } = req.body;

  if (receiverId === req.user._id.toString()) {
    res.status(400);
    throw new Error("You cannot send a swap request to yourself");
  }

  const swap = await SwapRequest.create({
    sender: req.user._id,
    receiver: receiverId,
    teachSkill,
    learnSkill,
    message: message ? `${message}${preferredTime ? ` | Preferred time: ${preferredTime}` : ""}` : preferredTime || "",
  });

  await Notification.create({
    user: receiverId,
    title: "New Swap Request 🔄",
    message: `${req.user.name} wants to swap skills with you.`,
    type: "swap",
    link: `/swaps`,
  });

  const populated = await swap.populate([
    { path: "sender", select: "name profileImage rating" },
    { path: "receiver", select: "name profileImage rating" },
    { path: "teachSkill" },
    { path: "learnSkill" },
  ]);

  res.status(201).json({ success: true, swap: populated });
});

// @desc  Get my swap requests (sent + received)
// @route GET /api/swaps
const getMySwaps = asyncHandler(async (req, res) => {
  const swaps = await SwapRequest.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  })
    .populate("sender", "name profileImage rating city")
    .populate("receiver", "name profileImage rating city")
    .populate("teachSkill")
    .populate("learnSkill")
    .sort("-createdAt");

  res.json({ success: true, swaps });
});

// @desc  Respond to swap request (accept/reject) (Module 8)
// @route PUT /api/swaps/:id/respond
const respondToSwap = asyncHandler(async (req, res) => {
  const { action } = req.body; // "accepted" | "rejected"
  const swap = await SwapRequest.findById(req.params.id);

  if (!swap) {
    res.status(404);
    throw new Error("Swap request not found");
  }
  if (swap.receiver.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to respond to this request");
  }

  swap.status = action;
  await swap.save();

  if (action === "accepted") {
    await User.findByIdAndUpdate(swap.sender, { $inc: { totalSwaps: 1 } });
    await User.findByIdAndUpdate(swap.receiver, { $inc: { totalSwaps: 1 } });
  }

  await Notification.create({
    user: swap.sender,
    title: action === "accepted" ? "Swap Accepted ✅" : "Swap Rejected ❌",
    message: `${req.user.name} has ${action} your swap request.`,
    type: "swap",
  });

  res.json({ success: true, swap });
});

// @desc  Cancel a swap request
// @route DELETE /api/swaps/:id
const cancelSwap = asyncHandler(async (req, res) => {
  const swap = await SwapRequest.findById(req.params.id);
  if (!swap) {
    res.status(404);
    throw new Error("Swap request not found");
  }
  if (swap.sender.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }
  swap.status = "cancelled";
  await swap.save();
  res.json({ success: true, swap });
});

module.exports = { sendSwapRequest, getMySwaps, respondToSwap, cancelSwap };
