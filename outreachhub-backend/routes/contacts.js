const express = require("express");
const Contact = require("../models/Contact");
const { verifyToken, isEditor } = require("../middleware/auth");

const router = express.Router();

// All contact routes require a valid JWT token
router.use(verifyToken);

// 1. GET /api/contacts — List contacts (supports search, tag filter, pagination)
router.get("/", async (req, res) => {
  try {
    const { search, tag, page = 1, limit = 10 } = req.query;
    const filter = { workspaceId: req.user.workspaceId };

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } }
      ];
    }
    if (tag) {
      filter.tags = tag;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const contacts = await Contact.find(filter)
      .sort({ name: 1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Contact.countDocuments(filter);

    res.status(200).json({ contacts, total, page: Number(page) });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. GET /api/contacts/:id — Get a single contact
router.get("/:id", async (req, res) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!contact) {
      return res.status(404).json({ message: "Contact not found" });
    }
    res.status(200).json(contact);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 3. POST /api/contacts — Create a contact (Editors only)
router.post("/", isEditor, async (req, res) => {
  try {
    const { name, phone, email, tags } = req.body;
    if (!name || !phone) {
      return res.status(400).json({ message: "Name and phone are required" });
    }

    const contact = await Contact.create({
      workspaceId: req.user.workspaceId,
      name,
      phone,
      email: email || "",
      tags: tags || []
    });

    res.status(201).json(contact);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "A contact with this phone number already exists" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 4. PUT /api/contacts/:id — Update a contact (Editors only)
router.put("/:id", isEditor, async (req, res) => {
  try {
    const { name, phone, email, tags } = req.body;
    const updated = await Contact.findOneAndUpdate(
      { _id: req.params.id, workspaceId: req.user.workspaceId },
      { $set: { name, phone, email, tags } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Contact not found" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 5. DELETE /api/contacts/:id — Delete a contact (Editors only)
router.delete("/:id", isEditor, async (req, res) => {
  try {
    const deleted = await Contact.findOneAndDelete({
      _id: req.params.id,
      workspaceId: req.user.workspaceId
    });
    if (!deleted) {
      return res.status(404).json({ message: "Contact not found" });
    }
    res.status(200).json({ message: "Contact deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;