
const express = require("express");

const router = express.Router();

const {
  getDashboardStats
} = require("../controllers/statsController");

const { protect } = require("../middleware/authMiddleware");

// All dashboard routes require authentication
router.get("/", protect, getDashboardStats);

module.exports = router;
