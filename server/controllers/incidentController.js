const Incident = require("../models/Incident");
const mongoose = require("mongoose");

const validStatuses = [
  "open",
  "investigating",
  "resolved"
];

const validSeverities = [
  "low",
  "medium",
  "high",
  "critical"
];

const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};


// =====================================
// CREATE INCIDENT
// POST /api/incidents
// =====================================
const createIncident = async (req, res) => {
  try {
    const {
      title,
      description,
      service,
      severity
    } = req.body;

    // Validate required fields
    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof service !== "string"
    ) {
      return res.status(400).json({
        message: "Title, description and service are required"
      });
    }

    if (
      !title.trim() ||
      !description.trim() ||
      !service.trim()
    ) {
      return res.status(400).json({
        message: "Title, description and service cannot be empty"
      });
    }

    if (title.trim().length < 5 || title.trim().length > 100) {
      return res.status(400).json({
        message: "Title must be between 5 and 100 characters"
      });
    }

    if (description.trim().length > 2000) {
      return res.status(400).json({
        message: "Description cannot exceed 2000 characters"
      });
    }

    if (service.trim().length > 100) {
      return res.status(400).json({
        message: "Service name cannot exceed 100 characters"
      });
    }

    const normalizedSeverity =
      typeof severity === "string"
        ? severity.trim().toLowerCase()
        : severity;

    if (
      normalizedSeverity !== undefined &&
      !validSeverities.includes(normalizedSeverity)
    ) {
      return res.status(400).json({
        message: "Invalid severity"
      });
    }

    // Create incident
    const incident = await Incident.create({
      title: title.trim(),
      description: description.trim(),
      service: service.trim(),
      severity: normalizedSeverity || "medium",

      // Always use the authenticated user's ID
      createdBy: req.user._id,

      // Automatically record initial status
      notes: [
        {
          text: "Incident created with status: Open",
          author: req.user._id,
          type: "status"
        }
      ]
    });

    return res.status(201).json({
      message: "Incident created successfully",
      incident
    });

  } catch (error) {
    console.error("Create incident error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Server error while creating incident"
    });
  }
};

// =====================================
// GET ALL INCIDENTS
// GET /api/incidents
// =====================================
const getIncidents = async (req, res) => {
  try {
    const {
      status,
      severity,
      search
    } = req.query;

    const filter = {};

    // Filter by status
    if (status) {
      const allowedStatuses = [
        "open",
        "investigating",
        "resolved"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          message: "Invalid status filter"
        });
      }

      filter.status = status;
    }

    // Filter by severity
    if (severity) {
      const allowedSeverities = [
        "low",
        "medium",
        "high",
        "critical"
      ];

      if (!allowedSeverities.includes(severity)) {
        return res.status(400).json({
          message: "Invalid severity filter"
        });
      }

      filter.severity = severity;
    }

    // Search incident title
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.title = {
        $regex: escapedSearch,
        $options: "i"
      };
    }

    const incidents = await Incident.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: incidents.length,
      incidents
    });

  } catch (error) {
    console.error("Get incidents error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching incidents"
    });
  }
};


// =====================================
// GET SINGLE INCIDENT
// GET /api/incidents/:id
// =====================================
const getIncidentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid incident ID"
      });
    }

    const incident = await Incident.findById(id)
      .populate("createdBy", "name email")
      .populate("notes.author", "name email");

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found"
      });
    }

    return res.status(200).json({
      incident
    });

  } catch (error) {
    console.error("Get incident error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching incident"
    });
  }
};


// =====================================
// UPDATE INCIDENT
// PATCH /api/incidents/:id
// =====================================
const updateIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid incident ID"
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found"
      });
    }

    const allowedFields = [
      "title",
      "description",
      "service",
      "severity",
      "status"
    ];

    const submittedFields = Object.keys(req.body);

    if (
      submittedFields.length === 0 ||
      submittedFields.some(
        field => !allowedFields.includes(field)
      )
    ) {
      return res.status(400).json({
        message: "Invalid or empty update fields"
      });
    }

    const oldStatus = incident.status;

    // Update ordinary fields
    for (const field of [
      "title",
      "description",
      "service",
      "severity"
    ]) {
      if (req.body[field] !== undefined) {
        if (typeof req.body[field] !== "string") {
          return res.status(400).json({
            message: `Invalid ${field}`
          });
        }

        const value = req.body[field].trim();

        if (!value) {
          return res.status(400).json({
            message: `${field} cannot be empty`
          });
        }

        incident[field] = value;
      }
    }

    if (
      incident.title.length < 5 ||
      incident.title.length > 100
    ) {
      return res.status(400).json({
        message: "Title must be between 5 and 100 characters"
      });
    }

    if (incident.description.length > 2000) {
      return res.status(400).json({
        message: "Description cannot exceed 2000 characters"
      });
    }

    if (incident.service.length > 100) {
      return res.status(400).json({
        message: "Service name cannot exceed 100 characters"
      });
    }

    if (req.body.severity !== undefined) {
      const normalizedSeverity = req.body.severity.trim().toLowerCase();

      if (!validSeverities.includes(normalizedSeverity)) {
        return res.status(400).json({
          message: "Invalid severity"
        });
      }

      incident.severity = normalizedSeverity;
    }

    // Handle status transition
    if (req.body.status !== undefined) {
      const newStatus = req.body.status;

      if (!validStatuses.includes(newStatus)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }

      const allowedTransitions = {
        open: ["investigating"],
        investigating: ["resolved"],
        resolved: ["investigating"]
      };

      if (
        newStatus !== oldStatus &&
        !allowedTransitions[oldStatus].includes(newStatus)
      ) {
        return res.status(400).json({
          message: `Cannot change status from ${oldStatus} to ${newStatus}`
        });
      }

      if (newStatus !== oldStatus) {
        incident.status = newStatus;

        incident.notes.push({
          text: `Status changed from ${oldStatus} to ${newStatus}`,
          author: req.user._id,
          type: "status"
        });

        incident.resolvedAt =
          newStatus === "resolved" ? new Date() : null;
      }
    }

    await incident.save();

    await incident.populate("createdBy", "name email");
    await incident.populate("notes.author", "name email");

    return res.status(200).json({
      message: "Incident updated successfully",
      incident
    });

  } catch (error) {
    console.error("Update incident error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Server error while updating incident"
    });
  }
};


// =====================================
// DELETE INCIDENT
// DELETE /api/incidents/:id
// =====================================
const deleteIncident = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid incident ID"
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found"
      });
    }

    // Only creator can delete
    if (
      incident.createdBy.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message: "You are not authorized to delete this incident"
      });
    }

    await incident.deleteOne();

    return res.status(200).json({
      message: "Incident deleted successfully"
    });

  } catch (error) {
    console.error("Delete incident error:", error.message);

    return res.status(500).json({
      message: "Server error while deleting incident"
    });
  }
};


// =====================================
// ADD INCIDENT NOTE
// POST /api/incidents/:id/notes
// =====================================
const addIncidentNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid incident ID"
      });
    }

    if (
      typeof text !== "string" ||
      !text.trim()
    ) {
      return res.status(400).json({
        message: "Comment text is required"
      });
    }

    if (text.trim().length > 2000) {
      return res.status(400).json({
        message: "Comment cannot exceed 2000 characters"
      });
    }

    const incident = await Incident.findById(id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found"
      });
    }

    incident.notes.push({
      text: text.trim(),
      author: req.user._id,
      type: "comment"
    });

    await incident.save();

    await incident.populate("notes.author", "name email");

    return res.status(201).json({
      message: "Comment added successfully",
      notes: incident.notes
    });

  } catch (error) {
    console.error("Add note error:", error.message);

    return res.status(500).json({
      message: "Server error while adding comment"
    });
  }
};


module.exports = {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
  addIncidentNote
};
