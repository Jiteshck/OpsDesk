
const express = require("express");

const router = express.Router();

const {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addIncidentNote
} = require("../controllers/incidentController");

const { protect } = require("../middleware/authMiddleware");

// All incident endpoints require authentication
router.use(protect);

// Collection routes
router.route("/")
  .post(createIncident)
  .get(getIncidents);

// Individual incident routes
router.route("/:id")
  .get(getIncidentById)
  .patch(updateIncident)
  .delete(deleteIncident);

// Timeline comments
router.post("/:id/notes", addIncidentNote);

module.exports = router;
