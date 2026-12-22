const express = require("express");
const bcrypt = require("bcryptjs");
const Workspace = require("../models/Workspace");
const WorkspaceUser = require("../models/WorkspaceUser");
const { verifyToken, isAdmin } = require("../middleware/auth");

const router = express.Router();

// All admin routes require an Admin JWT token
router.use(verifyToken, isAdmin);

// ==================== WORKSPACES ====================

// GET /api/admin/workspaces
router.get("/workspaces", async (req, res) => {
  try {
    const workspaces = await Workspace.find().sort({ createdAt: -1 });
    res.status(200).json(workspaces);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/admin/workspaces
router.post("/workspaces", async (req, res) => {
  try {
    const { name, status } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Workspace name is required" });
    }
    const workspace = await Workspace.create({ name, status: status || "active" });
    res.status(201).json(workspace);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/admin/workspaces/:id
router.put("/workspaces/:id", async (req, res) => {
  try {
    const { name, status } = req.body;
    const updated = await Workspace.findByIdAndUpdate(
      req.params.id,
      { $set: { name, status } },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: "Workspace not found" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/admin/workspaces/:id
router.delete("/workspaces/:id", async (req, res) => {
  try {
    const deleted = await Workspace.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Workspace not found" });
    }
    res.status(200).json({ message: "Workspace deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// ==================== WORKSPACE USERS ====================

// GET /api/admin/users (optional ?workspaceId=...)
router.get("/users", async (req, res) => {
  try {
    const filter = req.query.workspaceId ? { workspaceId: req.query.workspaceId } : {};
    const users = await WorkspaceUser.find(filter)
      .select("-passwordHash")
      .populate("workspaceId", "name");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// POST /api/admin/users
router.post("/users", async (req, res) => {
  try {
    const { workspaceId, name, email, password, role } = req.body;
    if (!workspaceId || !name || !email || !password) {
      return res.status(400).json({ message: "workspaceId, name, email, and password are required" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await WorkspaceUser.create({
      workspaceId,
      name,
      email,
      passwordHash,
      role: role || "Viewer"
    });

    res.status(201).json({
      _id: user._id,
      workspaceId: user.workspaceId,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "This email already exists in this workspace" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// PUT /api/admin/users/:id
router.put("/users/:id", async (req, res) => {
  try {
    const { name, role, password } = req.body;
    const updateFields = {};
    if (name) updateFields.name = name;
    if (role) updateFields.role = role;
    if (password) updateFields.passwordHash = await bcrypt.hash(password, 10);

    const updated = await WorkspaceUser.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true }
    ).select("-passwordHash");

    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", async (req, res) => {
  try {
    const deleted = await WorkspaceUser.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;