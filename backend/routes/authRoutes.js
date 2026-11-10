const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const router = express.Router();

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String
});

const User = mongoose.model("User", userSchema);

// Register API
router.post("/register", async (req, res) => {
  try {
    const { name, password, email } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const emailAddress = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({
      email: emailAddress
    });

    if (existingUser) {
      return res.status(400).json({
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: emailAddress,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful"
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// Login API
router.post("/login", async (req, res) => {
  try {
    const { password } = req.body;
    const emailAddress = String(req.body.email|| " ").trim().toLowerCase();

    const user = await User.findOne({ email: emailAddress });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ message: "Login successful", user: {
      id: user._id,
      name: user.name,
      email: user.email
    }});
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;