const asyncHandler = require("express-async-handler");
const Notification = require("../models/Notification");

// @desc  Get my notifications (Module 9)
// @route GET /api/notifications
const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort("-createdAt").limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, status: "unread" });
  res.json({ success: true, notifications, unreadCount });
});

// @desc  Mark notification as read
// @route PUT /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { status: "read" },
    { new: true }
  );
  res.json({ success: true, notification: notif });
});

// @desc  Mark all as read
// @route PUT /api/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, status: "unread" }, { status: "read" });
  res.json({ success: true, message: "All notifications marked as read" });
});

module.exports = { getNotifications, markAsRead, markAllAsRead };
