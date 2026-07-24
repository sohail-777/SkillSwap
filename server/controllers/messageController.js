const asyncHandler = require("express-async-handler");
const Message = require("../models/Message");
const User = require("../models/User");

// @desc  Get chat history with a specific user (Module 10)
// @route GET /api/messages/:userId
const getConversation = asyncHandler(async (req, res) => {
  const otherId = req.params.userId;
  const messages = await Message.find({
    $or: [
      { sender: req.user._id, receiver: otherId },
      { sender: otherId, receiver: req.user._id },
    ],
  }).sort("createdAt");

  await Message.updateMany(
    { sender: otherId, receiver: req.user._id, read: false },
    { read: true }
  );

  res.json({ success: true, messages });
});

// @desc  Send a message (REST fallback; socket.io used for real-time)
// @route POST /api/messages
const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, message, file } = req.body;
  const msg = await Message.create({
    sender: req.user._id,
    receiver: receiverId,
    message,
    file,
  });
  res.status(201).json({ success: true, message: msg });
});

// @desc  Get list of chat contacts (people I've messaged / swapped with)
// @route GET /api/messages
const getChatList = asyncHandler(async (req, res) => {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  }).sort("-createdAt");

  const contactMap = new Map();
  messages.forEach((m) => {
    const otherId = m.sender.toString() === req.user._id.toString() ? m.receiver.toString() : m.sender.toString();
    if (!contactMap.has(otherId)) {
      contactMap.set(otherId, { lastMessage: m.message, lastAt: m.createdAt, unread: 0 });
    }
    if (m.receiver.toString() === req.user._id.toString() && !m.read) {
      contactMap.get(otherId).unread += 1;
    }
  });

  const ids = [...contactMap.keys()];
  const users = await User.find({ _id: { $in: ids } }).select("name profileImage");

  const contacts = users.map((u) => ({
    user: u,
    ...contactMap.get(u._id.toString()),
  })).sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));

  res.json({ success: true, contacts });
});

module.exports = { getConversation, sendMessage, getChatList };
