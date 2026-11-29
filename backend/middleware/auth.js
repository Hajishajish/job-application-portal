const jwt = require("jsonwebtoken");
const User = require("../models/User");

async function loadUser(req, res, next, required) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!token) {
    if (required) {
      return res.status(401).json({ message: "Please sign in to continue" });
    }
    return next();
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({ message: "JWT_SECRET is not configured" });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Your session is invalid or expired" });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    return res.status(401).json({ message: "Account not found" });
  }

  req.user = user;
  return next();
}

function requireAuth(req, res, next) {
  return loadUser(req, res, next, true);
}

function optionalAuth(req, res, next) {
  return loadUser(req, res, next, false);
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Administrator access is required" });
  }
  return next();
}

module.exports = { requireAuth, optionalAuth, requireAdmin };
