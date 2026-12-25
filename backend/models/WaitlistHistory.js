const mongoose = require("mongoose");

const waitlistHistorySchema = new mongoose.Schema(
  {
    applicantId: { type: String, required: true, index: true },
    previousStatus: { type: String, required: true },
    newStatus: { type: String, required: true },
    adminUid: { type: String, default: "" },
    adminEmail: { type: String, default: "" },
    reason: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("WaitlistHistory", waitlistHistorySchema);
