const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const { requireAuth, requireAdmin, optionalAuth } = require("../middleware/auth");

// Submit application
router.post("/apply", optionalAuth, async (req, res) => {
  try {
    const {
      fullName,
      email,
      mobile,
      qualification,
      jobTitle,
      company
    } = req.body;

    if (![fullName, email, mobile, qualification, jobTitle, company].every(
      (value) => typeof value === "string" && value.trim()
    )) {
      return res.status(400).json({ message: "Complete all application fields" });
    }

    const application = await Application.create({
      userId: req.user?._id || null,
      fullName: req.user ? req.user.name : fullName.trim(),
      email: req.user ? req.user.email : String(email).trim().toLowerCase(),
      mobile: mobile.trim(),
      qualification: qualification.trim(),
      jobTitle: jobTitle.trim(),
      company: company.trim(),
      location: String(req.body.location || "").trim(),
      salary: String(req.body.salary || "").trim(),
      jobType: String(req.body.jobType || "").trim()
    });

    res.status(201).json({
      message: "Application submitted successfully!",
      applicationId: application._id
    });

  } catch (error) {
    console.error("Application error:", error);
    res.status(500).json({
      message: "Application submission failed"
    });
  }
});

router.get("/mine", requireAuth, async (req, res) => {
  try {
    const applications = await Application.find({
      userId: req.user._id
    }).sort({ appliedAt: -1 });
    res.json(applications);
  } catch (error) {
    console.error("Fetch user applications error:", error);
    res.status(500).json({ message: "Failed to fetch your applications" });
  }
});

// Get all applications for Admin
router.get("/all", requireAuth, requireAdmin, async (req, res) => {
  try {
    const applications = await Application.find().sort({ appliedAt: -1 });
    res.json(applications);

  } catch (error) {
    console.error("Fetch applications error:", error);
    res.status(500).json({ message: "Failed to fetch applications" });
  }
});

router.patch("/:id/status", requireAuth, requireAdmin, async (req, res) => {
  const allowedStatuses = ["Submitted", "Reviewing", "Interview", "Rejected", "Hired"];
  if (!allowedStatuses.includes(req.body.status)) {
    return res.status(400).json({ message: "Choose a valid application status" });
  }

  try {
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }
    res.json(application);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid application ID" });
    }
    console.error("Update application status error:", error);
    res.status(500).json({ message: "Failed to update application status" });
  }
});

// Delete an application
router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deletedApplication =
      await Application.findByIdAndDelete(req.params.id);

    if (!deletedApplication) {
      return res.status(404).json({
        message: "Application not found"
      });
    }

    res.json({
      message: "Application deleted successfully"
    });
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).json({
      message: "Failed to delete application"
    });
  }
});

module.exports = router;