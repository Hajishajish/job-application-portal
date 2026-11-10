const express = require("express");
const router = express.Router();
const Application = require("../models/Application");

// Submit application
router.post("/apply", async (req, res) => {
  try {
    const {
      fullName,
      email,
      mobile,
      qualification,
      jobTitle,
      company
    } = req.body;

    const application = await Application.create({
      fullName,
      email,
      mobile,
      qualification,
      jobTitle,
      company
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

// Get all applications for Admin
router.get("/all", async (req, res) => {
  try {
    const applications = await Application.find()
    res.json(applications);

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch applications" });
  }
});
// Delete an application
router.delete("/:id", async (req, res) => {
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