
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Server,
  TrendingUp
} from "lucide-react";

import api from "../services/api";

const initialStats = {
  overview: {
    total: 0,
    open: 0,
    investigating: 0,
    resolved: 0
  },
  severity: {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0
  },
  recentIncidents: []
};

const severityConfig = {
  critical: { label: "Critical", className: "severity-critical" },
  high: { label: "High", className: "severity-high" },
  medium: { label: "Medium", className: "severity-medium" },
  low: { label: "Low", className: "severity-low" }
};

const statusConfig = {
  open: { label: "Open", className: "status-open" },
  investigating: {
    label: "Investigating",
    className: "status-investigating"
  },
  resolved: { label: "Resolved", className: "status-resolved" }
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
};

const Dashboard = () => {
  const [stats, setStats] = useState(initialStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setError("");
      setLoading(true);

      const response = await api.get("/stats");

      setStats({
        ...initialStats,
        ...response.data,
        overview: {
          ...initialStats.overview,
          ...response.data.overview
        },
        severity: {
          ...initialStats.severity,
          ...response.data.severity
        },
        recentIncidents: response.data.recentIncidents || []
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const overviewCards = [
    {
      label: "Total Incidents",
      value: stats.overview.total,
      description: "All recorded incidents",
      icon: Activity,
      className: "metric-blue"
    },
    {
      label: "Open Incidents",
      value: stats.overview.open,
      description: "Awaiting investigation",
      icon: AlertCircle,
      className: "metric-orange"
    },
    {
      label: "Investigating",
      value: stats.overview.investigating,
      description: "Currently in progress",
      icon: Clock3,
      className: "metric-purple"
    },
    {
      label: "Resolved",
      value: stats.overview.resolved,
      description: "Successfully resolved",
      icon: CheckCircle2,
      className: "metric-green"
    }
  ];

  const severityItems = [
    { key: "critical", label: "Critical", color: "#dc4545" },
    { key: "high", label: "High", color: "#ed873e" },
    { key: "medium", label: "Medium", color: "#d5a52e" },
    { key: "low", label: "Low", color: "#3986d9" }
  ];


  return (
    <div className="dashboard">
      <div className="dashboard-welcome">
        <div>
          <span className="dashboard-eyebrow">OVERVIEW</span>
          <h2>Incident Overview</h2>
          <p>Here's what's happening across your services.</p>
        </div>

        <button
          type="button"
          className="refresh-button"
          onClick={fetchStats}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "spin" : ""} />
          <span>{loading ? "Refreshing..." : "Refresh"}</span>
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button type="button" onClick={fetchStats}>
            Try again
          </button>
        </div>
      )}

      <section className="metrics-grid">
        {overviewCards.map((card) => {
          const Icon = card.icon;

          return (
            <article className="metric-card" key={card.label}>
              <div className="metric-top">
                <span>{card.label}</span>
                <div className={`metric-icon ${card.className}`}>
                  <Icon size={20} />
                </div>
              </div>

              <div className="metric-value">
                {loading ? "—" : card.value}
              </div>

              <p>{card.description}</p>
            </article>
          );
        })}
      </section>

      <section className="dashboard-panels">
        <article className="dashboard-panel severity-panel">
          <div className="panel-heading">
            <div>
              <h3>Incidents by Severity</h3>
              <p>Distribution of reported incidents</p>
            </div>
            <AlertTriangle size={20} />
          </div>

          <div className="severity-list">
            {severityItems.map((item) => {
              const count = stats.severity[item.key];
              const percentage =
                stats.overview.total > 0
                  ? (count / stats.overview.total) * 100
                  : 0;

              return (
                <div className="severity-item" key={item.key}>
                  <div className="severity-info">
                    <span>
                      <i style={{ backgroundColor: item.color }} />
                      {item.label}
                    </span>
                    <strong>{loading ? "—" : count}</strong>
                  </div>

                  <div className="severity-track">
                    <div
                      className="severity-fill"
                      style={{
                        width: `${loading ? 0 : percentage}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="dashboard-panel summary-panel">
          <div className="panel-heading">
            <div>
              <h3>Resolution Summary</h3>
              <p>Current incident status breakdown</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="resolution-total">
            <strong>
              {loading ? "—" : stats.overview.total}
            </strong>
            <span>Total incidents</span>
          </div>

          <div className="resolution-bar">
            {["resolved", "investigating", "open"].map((status) => {
              const percentage =
                stats.overview.total > 0
                  ? (stats.overview[status] / stats.overview.total) * 100
                  : 0;

              return (
                <div
                  key={status}
                  className={`resolution-segment ${status}`}
                  style={{ width: `${loading ? 0 : percentage}%` }}
                />
              );
            })}
          </div>

          <div className="resolution-legend">
            <span><i className="legend-resolved" /> Resolved</span>
            <span><i className="legend-investigating" /> Investigating</span>
            <span><i className="legend-open" /> Open</span>
          </div>
        </article>
      </section>

      <section className="dashboard-panel recent-panel">
        <div className="panel-heading recent-heading">
          <div>
            <h3>Recent Incidents</h3>
            <p>The latest incidents reported in OpsDesk</p>
          </div>
          <Server size={20} />
        </div>

        {loading ? (
          <div className="table-message">Loading incidents...</div>
        ) : stats.recentIncidents.length === 0 ? (
          <div className="table-message">
            <Activity size={28} />
            <strong>No incidents yet</strong>
            <span>Create your first incident to get started.</span>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="recent-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Reported By</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {stats.recentIncidents.map((incident) => {
                  const severity =
                    severityConfig[incident.severity] ||
                    severityConfig.medium;

                  const status =
                    statusConfig[incident.status] ||
                    statusConfig.open;

                  return (
                    <tr key={incident._id}>
                      <td className="incident-title-cell">
                        {incident.title}
                      </td>
                      <td>{incident.service || "—"}</td>
                      <td>
                        <span className={`severity-badge ${severity.className}`}>
                          {severity.label}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td>{incident.createdBy?.name || "Unknown"}</td>
                      <td>{formatDate(incident.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
