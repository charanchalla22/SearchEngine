const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true },
  shortDescription: { type: String, default: "" },
  content: { type: String, default: "" },
  category: { type: String, default: "" },
  coverImage: { type: String, default: "" },
  status: { type: String, enum: ["draft", "scheduled", "published"], default: "draft" },
  publishedAt: { type: Date, default: null },
  authorUid: { type: String, default: "" },
  authorName: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Announcement", schema);
