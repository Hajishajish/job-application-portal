const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const express = require("express");
const multer = require("multer");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();
const resumeDirectory = path.join(__dirname, "..", "uploads", "resumes");
fs.mkdirSync(resumeDirectory, { recursive: true });

const allowedTypes = new Map([
  [".pdf", ["application/pdf"]],
  [".doc", ["application/msword", "application/octet-stream"]],
  [
    ".docx",
    ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"]
  ]
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: resumeDirectory,
    filename: (req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${crypto.randomBytes(16).toString("hex")}${extension}`);
    }
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const types = allowedTypes.get(extension);
    if (!types || !types.includes(file.mimetype)) {
      return callback(new Error("Upload a PDF, DOC, or DOCX resume"));
    }
    return callback(null, true);
  }
});

function removeFile(filename) {
  if (!filename) return Promise.resolve();
  return fs.promises.unlink(path.join(resumeDirectory, filename)).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

router.get("/me", requireAuth, (req, res) => {
  const { _id, name, email, role, phone, location, bio, resume } = req.user;
  res.json({
    id: _id,
    name,
    email,
    role,
    phone,
    location,
    bio,
    resume: resume?.originalName ? { originalName: resume.originalName } : null
  });
});

router.patch("/me", requireAuth, async (req, res) => {
  const name = String(req.body.name || "").trim();
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  req.user.name = name;
  req.user.phone = String(req.body.phone || "").trim();
  req.user.location = String(req.body.location || "").trim();
  req.user.bio = String(req.body.bio || "").trim();

  try {
    await req.user.save();
    res.json({
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      phone: req.user.phone,
      location: req.user.location,
      bio: req.user.bio,
      resume: req.user.resume?.originalName
        ? { originalName: req.user.resume.originalName }
        : null
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Failed to update profile" });
  }
});

router.post(
  "/me/resume",
  requireAuth,
  (req, res, next) => {
    upload.single("resume")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          message: error.code === "LIMIT_FILE_SIZE"
            ? "Resume must be 5 MB or smaller"
            : error.message
        });
      }
      return next();
    });
  },
  async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "Choose a resume to upload" });
    }

    const fileHandle = await fs.promises.open(req.file.path, "r");
    const header = Buffer.alloc(8);
    await fileHandle.read(header, 0, header.length, 0);
    await fileHandle.close();

    const extension = path.extname(req.file.originalname).toLowerCase();
    const validSignature =
      (extension === ".pdf" && header.toString("utf8", 0, 5) === "%PDF-") ||
      (extension === ".doc" && header.subarray(0, 4).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0]))) ||
      (extension === ".docx" && header.subarray(0, 4).toString("hex") === "504b0304");

    if (!validSignature) {
      await removeFile(req.file.filename);
      return res.status(400).json({ message: "The selected file is not a valid resume document" });
    }

    const previousFilename = req.user.resume?.filename;
    req.user.resume = {
      filename: req.file.filename,
      originalName: path.basename(req.file.originalname),
      mimetype: req.file.mimetype
    };

    try {
      await req.user.save();
    } catch (error) {
      await removeFile(req.file.filename);
      console.error("Save resume error:", error);
      return res.status(500).json({ message: "Failed to save resume" });
    }

    await removeFile(previousFilename);
    res.json({ message: "Resume uploaded successfully", originalName: req.user.resume.originalName });
  }
);

router.get("/me/resume", requireAuth, async (req, res) => {
  const filename = req.user.resume?.filename;
  if (!filename) {
    return res.status(404).json({ message: "No resume has been uploaded" });
  }

  const filePath = path.join(resumeDirectory, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ message: "Resume file is no longer available" });
  }

  return res.download(filePath, req.user.resume.originalName);
});

router.delete("/me/resume", requireAuth, async (req, res) => {
  const filename = req.user.resume?.filename;
  try {
    await removeFile(filename);
    req.user.resume = { filename: "", originalName: "", mimetype: "" };
    await req.user.save();
    res.json({ message: "Resume removed successfully" });
  } catch (error) {
    console.error("Delete resume error:", error);
    res.status(500).json({ message: "Failed to remove resume" });
  }
});

module.exports = router;
