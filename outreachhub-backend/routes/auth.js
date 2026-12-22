const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AdminUser = require("../models/AdminUser");
const WorkspaceUser = require("../models/WorkspaceUser");
require("../models/Workspace");

const router = express.Router();

// 1. Admin Portal Login
router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await AdminUser.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, admin.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { userId: admin._id, email: admin.email, userType: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({ token, name: admin.name, userType: "admin" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 2. OutreachHub Portal Login (Workspace Users)
router.post("/login", async (req, res) => {
  try {
    const { email, password, workspaceId } = req.body;

    // Find all workspace accounts with this email (supports multi-workspace!)
    const accounts = await WorkspaceUser.find({ email }).populate("workspaceId", "name");
    if (accounts.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    // Pick the requested workspace, or default to the first one
    let user = accounts[0];
    if (workspaceId) {
      user = accounts.find((acc) => acc.workspaceId._id.toString() === workspaceId) || accounts[0];
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      {
        userId: user._id,
        workspaceId: user.workspaceId._id,
        email: user.email,
        role: user.role,
        userType: "workspace_user"
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      token,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        workspaceId: user.workspaceId._id,
        workspaceName: user.workspaceId.name
      },
      workspaces: accounts.map((acc) => ({
        workspaceId: acc.workspaceId._id,
        workspaceName: acc.workspaceId.name,
        role: acc.role
      }))
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// 3. Logout (Frontend deletes the token from localStorage)
router.post("/logout", (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
});

module.exports = router;
