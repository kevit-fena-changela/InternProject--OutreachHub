const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware: allow frontend requests and read JSON bodies
app.use(cors());
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB Atlas!"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Simple test route
app.get("/", (req, res) => {
  res.json({ message: "OutreachHub API is running!" });
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const contactRoutes = require("./routes/contacts");
app.use("/api/contacts", contactRoutes);

const templateRoutes = require("./routes/templates");
app.use("/api/templates", templateRoutes);

const campaignRoutes = require("./routes/campaigns");
app.use("/api/campaigns", campaignRoutes);

const dashboardRoutes = require("./routes/dashboard");
const adminRoutes = require("./routes/admin");

app.use("/api/dashboard", dashboardRoutes);
app.use("/api/admin", adminRoutes);