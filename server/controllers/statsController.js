
const Incident = require("../models/Incident");

// =====================================
// GET DASHBOARD STATISTICS
// GET /api/stats
// =====================================
const getDashboardStats = async (req, res) => {
  try {

    // Count incidents by status
    const [
      totalIncidents,
      openIncidents,
      investigatingIncidents,
      resolvedIncidents
    ] = await Promise.all([
      Incident.countDocuments(),
      Incident.countDocuments({ status: "open" }),
      Incident.countDocuments({ status: "investigating" }),
      Incident.countDocuments({ status: "resolved" })
    ]);

    // Count incidents by severity
    const [
      criticalIncidents,
      highIncidents,
      mediumIncidents,
      lowIncidents
    ] = await Promise.all([
      Incident.countDocuments({ severity: "critical" }),
      Incident.countDocuments({ severity: "high" }),
      Incident.countDocuments({ severity: "medium" }),
      Incident.countDocuments({ severity: "low" })
    ]);

    // Get five most recently created incidents
    const recentIncidents = await Incident.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .limit(5)
      .select(
        "title service severity status createdBy createdAt"
      );

    return res.status(200).json({
      success: true,

      overview: {
        total: totalIncidents,
        open: openIncidents,
        investigating: investigatingIncidents,
        resolved: resolvedIncidents
      },

      severity: {
        critical: criticalIncidents,
        high: highIncidents,
        medium: mediumIncidents,
        low: lowIncidents
      },

      recentIncidents

    });

  } catch (error) {
    console.error("Dashboard statistics error:", error.message);

    return res.status(500).json({
      message: "Server error while fetching dashboard statistics"
    });
  }
};

module.exports = {
  getDashboardStats
};
