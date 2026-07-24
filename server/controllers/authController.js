const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// @desc  Register new user
// @route POST /api/auth/register
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone, city, college, occupation } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error("An account with this email already exists");
  }

  const emailVerifyToken = crypto.randomBytes(20).toString("hex");

  const user = await User.create({
    name,
    email,
    password,
    phone,
    city,
    college,
    occupation,
    emailVerifyToken,
    isEmailVerified: true, // simplified flow: auto-verified (module 1 simulated)
  });

  res.status(201).json({
    success: true,
    message: "Registration successful! You can now log in.",
    user: user.toSafeObject(),
    token: generateToken(user._id, user.role),
  });
});

// @desc  Verify email (simulated)
// @route GET /api/auth/verify/:token
const verifyEmail = asyncHandler(async (req, res) => {
  const user = await User.findOne({ emailVerifyToken: req.params.token });
  if (!user) {
    res.status(400);
    throw new Error("Invalid or expired verification link");
  }
  user.isEmailVerified = true;
  user.emailVerifyToken = "";
  await user.save();
  res.json({ success: true, message: "Email verified successfully" });
});

// @desc  Login user
// @route POST /api/auth/login
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (user.status === "blocked") {
    res.status(403);
    throw new Error("Your account has been blocked. Contact support.");
  }

  user.lastLogin = new Date();
  await user.save();

  res.json({
    success: true,
    message: "Login successful",
    user: user.toSafeObject(),
    token: generateToken(user._id, user.role),
  });
});

// @desc  Get logged-in user
// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate("skillsToTeach.skill")
    .populate("skillsToLearn.skill")
    .populate("badges");
  res.json({ success: true, user });
});

module.exports = { registerUser, loginUser, getMe, verifyEmail };
