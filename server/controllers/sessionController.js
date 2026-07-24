const asyncHandler = require("express-async-handler");
const Session = require("../models/Session");
const SwapRequest = require("../models/SwapRequest");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { evaluateBadges } = require("../utils/badgeEngine");

// @desc  Schedule a session for an accepted swap (Module 11)
// @route POST /api/sessions
const scheduleSession = asyncHandler(async (req, res) => {
  const { swapId, date, time, duration, mode, meetingLink, location } = req.body;

  const swap = await SwapRequest.findById(swapId);
  if (!swap) {
    res.status(404);
    throw new Error("Swap not found");
  }
  if (swap.status !== "accepted") {
    res.status(400);
    throw new Error("Swap must be accepted before scheduling a session");
  }
  const isParticipant = [swap.sender.toString(), swap.receiver.toString()].includes(req.user._id.toString());
  if (!isParticipant) {
    res.status(403);
    throw new Error("Not authorized");
  }

  const session = await Session.create({ swap: swapId, date, time, duration, mode, meetingLink, location });

  const otherUserId = swap.sender.toString() === req.user._id.toString() ? swap.receiver : swap.sender;
  await Notification.create({
    user: otherUserId,
    title: "Session Scheduled 📅",
    message: `A new session has been scheduled on ${new Date(date).toDateString()} at ${time}.`,
    type: "session",
  });

  res.status(201).json({ success: true, session });
});

// @desc  Get my sessions (upcoming + completed) (Module 12)
// @route GET /api/sessions
const getMySessions = asyncHandler(async (req, res) => {
  const mySwaps = await SwapRequest.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  }).select("_id");

  const swapIds = mySwaps.map((s) => s._id);

  const sessions = await Session.find({ swap: { $in: swapIds } })
    .populate({
      path: "swap",
      populate: [
        { path: "sender", select: "name profileImage" },
        { path: "receiver", select: "name profileImage" },
        { path: "teachSkill" },
        { path: "learnSkill" },
      ],
    })
    .sort("date");

  res.json({ success: true, sessions });
});

// @desc  Update session status / progress (Module 13)
// @route PUT /api/sessions/:id
const updateSession = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id).populate("swap");
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  const { status, teacherUpdate, learnerUpdate, progressPercent, date, time, duration, mode, meetingLink, location } = req.body;

  if (status) session.status = status;
  if (teacherUpdate) session.teacherUpdate = { ...session.teacherUpdate, ...teacherUpdate };
  if (learnerUpdate) session.learnerUpdate = { ...session.learnerUpdate, ...learnerUpdate };
  if (progressPercent !== undefined) session.progressPercent = progressPercent;
  if (date) session.date = date;
  if (time) session.time = time;
  if (duration) session.duration = duration;
  if (mode) session.mode = mode;
  if (meetingLink !== undefined) session.meetingLink = meetingLink;
  if (location !== undefined) session.location = location;

  await session.save();

  if (status === "completed") {
    const swap = session.swap;
    const hours = (session.duration || 60) / 60;
    const teacher = await User.findById(swap.sender);
    const learner = await User.findById(swap.receiver);

    teacher.hoursTaught += hours;
    teacher.streak += 1;
    learner.hoursLearned += hours;
    learner.streak += 1;

    await teacher.save();
    await learner.save();

    await evaluateBadges(teacher);
    await evaluateBadges(learner);
  }

  res.json({ success: true, session });
});

// @desc  Upload / attach a resource to a session (Module 14)
// @route POST /api/sessions/:id/resources
const addResource = asyncHandler(async (req, res) => {
  const session = await Session.findById(req.params.id);
  if (!session) {
    res.status(404);
    throw new Error("Session not found");
  }

  const { type, title, url } = req.body;
  const fileUrl = req.file ? `/uploads/${req.file.filename}` : url;

  session.resources.push({ type, title, url: fileUrl, uploadedBy: req.user._id });
  await session.save();

  res.status(201).json({ success: true, resources: session.resources });
});

module.exports = { scheduleSession, getMySessions, updateSession, addResource };
