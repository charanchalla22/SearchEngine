const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  campaignId: { type: String, default: "" },
  recipientEmail: { type: String, required: true },
  recipientId: { type: String, default: "" },
  status: {
    type: String,
    enum: ["sent", "failed", "pending", "skipped_unsubscribed"],
    default: "pending"
  },
  attempts: { type: Number, default: 1 },
  lastError: { type: String, default: "" },
  sentAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model("EmailLog", schema);
