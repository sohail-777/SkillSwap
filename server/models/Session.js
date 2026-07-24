const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    swap: { type: mongoose.Schema.Types.ObjectId, ref: "SwapRequest", required: true },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    duration: { type: Number, default: 60 }, // minutes
    mode: { type: String, enum: ["online", "offline"], default: "online" },
    meetingLink: { type: String, default: "" },
    location: { type: String, default: "" },
    status: {
      type: String,
      enum: ["scheduled", "ongoing", "completed", "cancelled"],
      default: "scheduled",
    },

    // Module 13 — Progress Tracking
    teacherUpdate: {
      completed: { type: Boolean, default: false },
      homeworkGiven: { type: String, default: "" },
      remarks: { type: String, default: "" },
    },
    learnerUpdate: {
      completed: { type: Boolean, default: false },
      needRevision: { type: Boolean, default: false },
      needPractice: { type: Boolean, default: false },
    },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },

    // Module 14 — Resource Sharing
    resources: [
      {
        type: { type: String, enum: ["pdf", "video", "github", "notes", "assignment"], default: "notes" },
        title: { type: String, default: "" },
        url: { type: String, default: "" },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Session", sessionSchema);
