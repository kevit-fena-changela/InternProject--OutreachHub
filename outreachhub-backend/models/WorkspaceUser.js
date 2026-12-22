const mongoose = require("mongoose");

const workspaceUserSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["Editor", "Viewer"], default: "Viewer" },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("WorkspaceUser", workspaceUserSchema, "workspace_users");
