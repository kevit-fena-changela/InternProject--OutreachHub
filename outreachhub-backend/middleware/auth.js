const jwt = require("jsonwebtoken");

// 1. Check if the user sent a valid JWT token
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  // Header looks like: "Bearer eyJhbGciOi..."
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Contains userId, role, workspaceId, userType
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

// 2. Allow only Admin users (for Admin Portal routes)
function isAdmin(req, res, next) {
  if (req.user.userType !== "admin") {
    return res.status(403).json({ message: "Admin access only." });
  }
  next();
}

// 3. Allow only Editors to create, update, or delete (Viewers are read-only)
function isEditor(req, res, next) {
  if (req.user.role !== "Editor") {
    return res.status(403).json({ message: "Forbidden: Editors only." });
  }
  next();
}

module.exports = { verifyToken, isAdmin, isEditor };
