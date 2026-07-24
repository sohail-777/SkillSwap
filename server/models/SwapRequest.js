const mongoose = require("mongoose");

const swapRequestSchema = new mongoose.Schema(
  {
    sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    teachSkill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    learnSkill: { type: mongoose.Schema.Types.ObjectId, ref: "Skill", required: true },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "completed", "cancelled"],
      default: "pending",
    },
    message: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SwapRequest", swapRequestSchema);
