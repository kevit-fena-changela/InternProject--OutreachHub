const express = require("express");
const MessageTemplate = require("../models/MessageTemplate");
const { verifyToken, isEditor } = require("../middleware/auth");

const router = express.Router();

// All template routes require a valid JWT token
router.use(verifyToken);

// 1. GET /api/templates — List all templates for the logged-in workspace
router.get("/", async (req, res) => {
  try {
    const { type } = req.query;
    const filter = { workspaceId: req.user.workspaceId };
    if (type) filter.type = type;

    const templates = await MessageTemplate.find(filter).sort({ createdAt: -1 });
    res.status(200).json(templates);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. GET /api/templates/:id — Get a single template
router.get("/:id", async (req, res) => {
  try {
    const template = await MessageTemplate.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }
    res.status(200).json(template);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 3. POST /api/templates — Create a template (Editors only)
router.post("/", isEditor, async (req, res) => {
  try {
    const { name, type, content, imageUrl } = req.body;
    if (!name || !content) {
      return res.status(400).json({ message: "Name and content are required" });
    }

    const template = await MessageTemplate.create({
      workspaceId: req.user.workspaceId,
      name,
      type: type || "text",
      content,
      imageUrl: imageUrl || ""
    });

    res.status(201).json(template);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 4. PUT /api/templates/:id — Update a template (Editors only)
router.put("/:id", isEditor, async (req, res) => {
  try {
    const { name, type, content, imageUrl } = req.body;
    const updated = await MessageTemplate.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.user.workspaceId },
      { $set: { name, type, content, imageUrl } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Template not found" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 5. DELETE /api/templates/:id — Delete a template (Editors only)
router.delete("/:id", isEditor, async (req, res) => {
  try {
    const deleted = await MessageTemplate.findOneAndDelete({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!deleted) {
      return res.status(404).json({ message: "Template not found" });
    }
    res.status(200).json({ message: "Template deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;