const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const User = require("../models/User");
const connectDB = require("../config/db");

async function promoteAdmin() {
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (!email) {
    throw new Error("Set ADMIN_EMAIL in backend/.env to the existing account email");
  }

  await connectDB();
  try {
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("No existing account matches ADMIN_EMAIL; register that account first");
    }

    if (user.role === "admin") {
      console.log("The configured account is already an administrator.");
      return;
    }

    const anotherAdmin = await User.exists({
      role: "admin",
      _id: { $ne: user._id }
    });
    if (anotherAdmin) {
      throw new Error("Another administrator already exists; refusing to promote a second account");
    }

    const result = await User.updateOne(
      { _id: user._id, role: "user" },
      { $set: { role: "admin" } }
    );
    if (result.modifiedCount !== 1) {
      throw new Error("The account role changed unexpectedly; no promotion was completed");
    }

    console.log(`Administrator access granted to ${email}.`);
  } finally {
    await mongoose.disconnect();
  }
}

promoteAdmin().catch((error) => {
  console.error("Admin setup failed:", error.message);
  process.exitCode = 1;
});
