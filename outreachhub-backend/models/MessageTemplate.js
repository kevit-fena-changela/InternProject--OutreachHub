const mongoose = require("mongoose");

const messageTemplateSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ["text", "image"], default: "text" },
  content: { type: String, required: true },
  imageUrl: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("MessageTemplate", messageTemplateSchema, "message_templates");