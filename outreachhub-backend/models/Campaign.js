const mongoose = require("mongoose");

const campaignSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  name: { type: String, required: true },
  targetTags: { type: [String], default: [] },
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: "MessageTemplate", required: true },
  status: { type: String, enum: ["draft", "completed"], default: "draft" },
  launchedAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Campaign", campaignSchema, "campaigns");