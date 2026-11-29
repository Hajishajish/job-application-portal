const express = require("express");
const Job = require("../models/Job");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();
const jobTypes = ["Full-time", "Part-time", "Contract", "Internship", "Remote"];

function getJobFields(body) {
  return {
    title: String(body.title || "").trim(),
    company: String(body.company || "").trim(),
    location: String(body.location || "").trim(),
    salary: String(body.salary || "").trim(),
    jobType: String(body.jobType || "").trim(),
    category: String(body.category || "").trim(),
    description: String(body.description || "").trim()
  };
}

function validateJob(fields) {
  return (
    Object.values(fields).every(Boolean) &&
    jobTypes.includes(fields.jobType)
  );
}

router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    console.error("Fetch jobs error:", error);
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
});

router.post("/", requireAuth, requireAdmin, async (req, res) => {
  const fields = getJobFields(req.body);
  if (!validateJob(fields)) {
    return res.status(400).json({
      message: "Complete every job field and choose a valid job type"
    });
  }

  try {
    const job = await Job.create(fields);
    res.status(201).json(job);
  } catch (error) {
    console.error("Create job error:", error);
    res.status(500).json({ message: "Failed to create job" });
  }
});

router.patch("/:id", requireAuth, requireAdmin, async (req, res) => {
  const fields = getJobFields(req.body);
  if (!validateJob(fields)) {
    return res.status(400).json({
      message: "Complete every job field and choose a valid job type"
    });
  }

  try {
    const job = await Job.findByIdAndUpdate(req.params.id, fields, {
      new: true,
      runValidators: true
    });
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid job ID" });
    }
    console.error("Update job error:", error);
    res.status(500).json({ message: "Failed to update job" });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ message: "Invalid job ID" });
    }
    console.error("Delete job error:", error);
    res.status(500).json({ message: "Failed to delete job" });
  }
});

module.exports = router;
