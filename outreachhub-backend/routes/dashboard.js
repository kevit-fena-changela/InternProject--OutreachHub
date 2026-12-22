const express = require("express");
const mongoose = require("mongoose");
const Campaign = require("../models/Campaign");
const CampaignMessage = require("../models/CampaignMessage");
const Contact = require("../models/Contact");
const { verifyToken } = require("../middleware/auth");

const router = express.Router();

// Requires a valid workspace user JWT token
router.use(verifyToken);

// GET /api/dashboard?startDate=2026-01-01&endDate=2026-12-31
router.get("/", async (req, res) => {
  try {
    // Aggregations need a real ObjectId, not a plain string
    const wsId = new mongoose.Types.ObjectId(req.user.workspaceId);

    const startDate = req.query.startDate
      ? new Date(req.query.startDate)
      : new Date("2026-01-01");
    const endDate = req.query.endDate
      ? new Date(req.query.endDate)
      : new Date("2026-12-31");

    // Chart 1: Campaigns done per day
    const campaignsPerDay = await Campaign.aggregate([
      {
        $match: {
          workspaceId: wsId,
          status: "completed",
          launchedAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$launchedAt" } },
          totalCampaigns: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Chart 2: Messages sent per message type per day
    const messagesPerTypePerDay = await CampaignMessage.aggregate([
      {
        $match: {
          workspaceId: wsId,
          sentAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: {
            day: { $dateToString: { format: "%Y-%m-%d", date: "$sentAt" } },
            type: "$templateSnapshot.type"
          },
          totalMessages: { $sum: 1 }
        }
      },
      { $sort: { "_id.day": 1 } }
    ]);

    // Chart 3: Unique contacts reached per day
    const uniqueContactsPerDay = await CampaignMessage.aggregate([
      {
        $match: {
          workspaceId: wsId,
          sentAt: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$sentAt" } },
          uniqueContacts: { $addToSet: "$contactId" }
        }
      },
      {
        $project: {
          _id: 1,
          contactsReached: { $size: "$uniqueContacts" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Table 1: Recent 5 campaigns
    const recentCampaigns = await Campaign.find(
      { workspaceId: wsId },
      { name: 1, targetTags: 1, status: 1, createdAt: 1 }
    )
      .sort({ createdAt: -1 })
      .limit(5);

    // Table 2: Top 5 tags by contact count
    const topTags = await Contact.aggregate([
      { $match: { workspaceId: wsId } },
      { $unwind: "$tags" },
      {
        $group: {
          _id: "$tags",
          contactCount: { $sum: 1 }
        }
      },
      { $sort: { contactCount: -1 } },
      { $limit: 5 }
    ]);

    res.status(200).json({
      campaignsPerDay,
      messagesPerTypePerDay,
      uniqueContactsPerDay,
      recentCampaigns,
      topTags
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;