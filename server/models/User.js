const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Embedded sub-document: replaces the old UserSkills MySQL table
const userSkillSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "Expert"],
      default: "Beginner",
    },
    experience: { type: String, default: "" },
    certificate: { type: String, default: "" }, // file path / url
  },
  { _id: true, timestamps: true }
);

// Embedded sub-document: replaces the old LearningGoals MySQL table
const learningGoalSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    priority: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  },
  { _id: true, timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, default: "" },
    city: { type: String, default: "" },
    college: { type: String, default: "" },
    occupation: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 500 },
    profileImage: { type: String, default: "" },
    experience: { type: String, default: "" },
    languages: [{ type: String }],
    availability: { type: String, default: "" },
    location: { type: String, default: "" },
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    portfolio: { type: String, default: "" },

    isEmailVerified: { type: Boolean, default: true },
    emailVerifyToken: { type: String, default: "" },

    role: { type: String, enum: ["user", "admin"], default: "user" },
    status: { type: String, enum: ["active", "blocked", "pending"], default: "active" },

    bookmarkedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    bookmarkedSkills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    recentSearches: [{ type: String }],

    hoursLearned: { type: Number, default: 0 },
    hoursTaught: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },

    skillsToTeach: [userSkillSchema],
    skillsToLearn: [learningGoalSchema],

    badges: [{ type: mongoose.Schema.Types.ObjectId, ref: "Badge" }],
    rating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
    totalSwaps: { type: Number, default: 0 },

    lastLogin: { type: Date },
  },
  { timestamps: true } // adds createdAt / updatedAt automatically (replaces created_at)
);

userSchema.index({ name: "text", bio: "text", city: "text" });

// Hash password before save
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
