const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  phaseLabel: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  status: { type: String, enum: ["Completed", "In Progress", "Planned"], default: "Planned" },
  expectedDate: { type: String, default: "" },
  displayOrder: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Roadmap", schema);
