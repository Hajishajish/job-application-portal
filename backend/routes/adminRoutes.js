const express = require("express");
const Application = require("../models/Application");
const Job = require("../models/Job");
const User = require("../models/User");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/stats", requireAuth, requireAdmin, async (req, res) => {
  try {
    const [jobs, applications, users] = await Promise.all([
      Job.countDocuments({ isActive: true }),
      Application.countDocuments(),
      User.countDocuments()
    ]);
    res.json({ jobs, applications, users });
  } catch (error) {
    console.error("Fetch admin stats error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard statistics" });
  }
});

module.exports = router;
