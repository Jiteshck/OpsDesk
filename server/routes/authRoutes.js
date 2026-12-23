
const express = require("express");

const {
  register,
  login,
  logout,
  getMe
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { rateLimit } = require("express-rate-limit");

const router = express.Router();

// Login rate limit: 5 requests per 15 minutes
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Please try again after 15 minutes."
  }
});

// Registration rate limit: 5 requests per hour
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many registration attempts. Please try again later."
  }
});

// Public routes
router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);

// Logout and current-user routes
router.post("/logout", logout);
router.get("/me", protect, getMe);

module.exports = router;
