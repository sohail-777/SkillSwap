const mongoose = require("mongoose");

const skillSchema = new mongoose.Schema(
  {
    skillName: { type: String, required: true, trim: true, unique: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "✨" },
    isApproved: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Skill", skillSchema);
