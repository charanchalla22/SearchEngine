const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  key: { type: String, default: "platform", unique: true },
  senderAddress: { type: String, default: "updates@leedscout.dev" },
  dailyQuotaLimit: { type: Number, default: 50000 },
  dailyEmailsSent: { type: Number, default: 0 },
  notifyOnSpike: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("PlatformSettings", schema);

