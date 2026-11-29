
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  },
  fullName: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  mobile: {
    type: String,
    required: true
  },
  qualification: {
    type: String,
    required: true
  },
  jobTitle: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ""
  },
  salary: {
    type: String,
    default: ""
  },
  jobType: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["Submitted", "Reviewing", "Interview", "Rejected", "Hired"],
    default: "Submitted"
  },
  appliedAt: {
    type: Date,
    default: Date.now
  }
});

applicationSchema.index({ userId: 1, appliedAt: -1 });

module.exports = mongoose.model("Application", applicationSchema);