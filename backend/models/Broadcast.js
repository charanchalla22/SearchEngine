const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  title: { type: String, required: true },
  subject: { type: String, required: true },
  category: { type: String, default: "" },
  emailContent: { type: String, default: "" },
  targetAudience: { type: String, default: "all" },
  targetRole: { type: String, default: "" },
  recipientCount: { type: Number, default: 0 },
  sentCount: { type: Number, default: 0 },
  failedCount: { type: Number, default: 0 },
  pendingCount: { type: Number, default: 0 },
  status: { type: String, default: "Draft" },
  publishToUpdates: { type: Boolean, default: false },
  includeUnsubscribe: { type: Boolean, default: true },
  scheduledAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  createdByUid: { type: String, default: "" },
  createdByName: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Broadcast", schema);
