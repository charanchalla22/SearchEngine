const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  adminUid: { type: String, default: "" },
  adminName: { type: String, default: "" },
  action: { type: String, required: true },
  entityType: { type: String, default: "" },
  entityId: { type: String, default: "" },
  details: { type: String, default: "" },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model("ActivityLog", schema);
