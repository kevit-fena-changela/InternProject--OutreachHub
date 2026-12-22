const mongoose = require("mongoose");

const campaignMessageSchema = new mongoose.Schema({
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
  campaignId: { type: mongoose.Schema.Types.ObjectId, ref: "Campaign", required: true },
  contactId: { type: mongoose.Schema.Types.ObjectId, ref: "Contact", required: true },
  contactSnapshot: {
    name: String,
    phone: String
  },
  templateSnapshot: {
    name: String,
    type: String,
    content: String,
    imageUrl: String
  },
  sentAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("CampaignMessage", campaignMessageSchema, "campaign_messages");