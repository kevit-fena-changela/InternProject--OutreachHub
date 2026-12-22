const express = require("express");
const Campaign = require("../models/Campaign");
const CampaignMessage = require("../models/CampaignMessage");
const Contact = require("../models/Contact");
const MessageTemplate = require("../models/MessageTemplate");
const { verifyToken, isEditor } = require("../middleware/auth");

const router = express.Router();

// All campaign routes require a valid JWT token
router.use(verifyToken);

// 1. GET /api/campaigns — List all campaigns for the workspace
router.get("/", async (req, res) => {
  try {
    const campaigns = await Campaign.find({ workspaceId: req.user.workspaceId })
      .populate("templateId", "name type")
      .sort({ createdAt: -1 });
    res.status(200).json(campaigns);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. GET /api/campaigns/:id — Get single campaign + its sent messages
router.get("/:id", async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    }).populate("templateId");

    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const messages = await CampaignMessage.find({
      campaignId: campaign._id,
      workspaceId: req.user.workspaceId
    });

    res.status(200).json({ campaign, messages });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 3. POST /api/campaigns — Create a draft campaign (Editors only)
router.post("/", isEditor, async (req, res) => {
  try {
    const { name, targetTags, templateId } = req.body;
    if (!name || !templateId) {
      return res.status(400).json({ message: "Name and templateId are required" });
    }

    const campaign = await Campaign.create({
      workspaceId: req.user.workspaceId,
      name,
      targetTags: targetTags || [],
      templateId,
      status: "draft"
    });

    res.status(201).json(campaign);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 4. PUT /api/campaigns/:id — Update a draft campaign (Editors only)
router.put("/:id", isEditor, async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    if (campaign.status === "completed") {
      return res.status(400).json({ message: "Cannot edit a completed campaign" });
    }

    const { name, targetTags, templateId } = req.body;
    campaign.name = name || campaign.name;
    campaign.targetTags = targetTags || campaign.targetTags;
    campaign.templateId = templateId || campaign.templateId;
    await campaign.save();

    res.status(200).json(campaign);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 5. POST /api/campaigns/:id/launch — Launch a draft campaign (Editors only)
router.post("/:id/launch", isEditor, async (req, res) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    if (campaign.status === "completed") {
      return res.status(400).json({ message: "Campaign is already completed" });
    }

    const template = await MessageTemplate.findById(campaign.templateId);
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }

    // Find all contacts in this workspace matching any of the targetTags
    const contactFilter = { workspaceId: req.user.workspaceId };
    if (campaign.targetTags.length > 0) {
      contactFilter.tags = { $in: campaign.targetTags };
    }
    const contacts = await Contact.find(contactFilter);

    // Create a CampaignMessage record for each matched contact
    const now = new Date();
    const messageDocs = contacts.map((c) => ({
      workspaceId: req.user.workspaceId,
      campaignId: campaign._id,
      contactId: c._id,
      contactSnapshot: { name: c.name, phone: c.phone },
      templateSnapshot: {
        name: template.name,
        type: template.type,
        content: template.content,
        imageUrl: template.imageUrl
      },
      sentAt: now
    }));

    if (messageDocs.length > 0) {
      await CampaignMessage.insertMany(messageDocs);
    }

    campaign.status = "completed";
    campaign.launchedAt = now;
    await campaign.save();

    res.status(200).json({
      message: "Campaign launched successfully",
      messagesSent: messageDocs.length,
      campaign
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 6. POST /api/campaigns/:id/copy — Copy any campaign into a new draft (Editors only)
router.post("/:id/copy", isEditor, async (req, res) => {
  try {
    const original = await Campaign.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!original) {
      return res.status(404).json({ message: "Campaign not found" });
    }

    const copy = await Campaign.create({
      workspaceId: req.user.workspaceId,
      name: original.name + " (Copy)",
      targetTags: original.targetTags,
      templateId: original.templateId,
      status: "draft"
    });

    res.status(201).json(copy);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 7. DELETE /api/campaigns/:id — Delete a campaign (Editors only)
router.delete("/:id", isEditor, async (req, res) => {
  try {
    const deleted = await Campaign.findOneAndDelete({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!deleted) {
      return res.status(404).json({ message: "Campaign not found" });
    }
    res.status(200).json({ message: "Campaign deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;