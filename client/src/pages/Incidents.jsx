
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../context/ToastContext";
import {
  Search,
  Plus,
  RefreshCw,
  AlertCircle,
  ClipboardList
} from "lucide-react";

import api from "../services/api";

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

const Incidents = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const manualRefreshRef = useRef(false);

  const [incidents, setIncidents] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/incidents", {
          params: {
            search: search.trim(),
            status,
            severity
          }
        });

        if (active) {
          setIncidents(response.data.incidents || []);

          if (manualRefreshRef.current) {
            showToast("Incident records refreshed successfully.", "success");
            manualRefreshRef.current = false;
          }
        }
      } catch (err) {
          if (active) {
            const errorMessage =
              err.response?.data?.message ||
              "Unable to load incidents.";

            setError(errorMessage);
            showToast(errorMessage, "error");
            manualRefreshRef.current = false;
          }
        } finally {
        if (active) setLoading(false);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, status, severity, refreshKey, showToast]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setSeverity("");
  };

  return (
    <div className="incidents-page">

      <div className="incidents-toolbar">
        <div className="incidents-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search incidents by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          aria-label="Filter by severity"
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <button
          className="clear-filters-button"
          type="button"
          onClick={clearFilters}
        >
          Clear
        </button>

        <button
          className="create-incident-button"
          type="button"
          onClick={() => navigate("/incidents/new")}
        >
          <Plus size={17} />
          New Incident
        </button>
      </div>

      <div className="incidents-list-header">
        <div>
          <h2>Incident Records</h2>
          <p>
            {loading
              ? "Loading incident records..."
              : `${incidents.length} incident(s) found`}
          </p>
        </div>

        <button
          className="refresh-button"
          type="button"
          onClick={() => {
            manualRefreshRef.current = true;
            setRefreshKey((current) => current + 1);
          }}
          disabled={loading}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="dashboard-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="dashboard-panel incidents-table-panel">
        {loading ? (
          <div className="table-message">
            Loading incidents...
          </div>
        ) : error ? (
          <div className="table-message">
            Unable to display incident records.
          </div>
        ) : incidents.length === 0 ? (
          <div className="table-message">
            <ClipboardList size={30} />
            <strong>No incidents found</strong>
            <span>
              Try changing your search or filters, or create a new incident.
            </span>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="recent-table incidents-table">
              <thead>
                <tr>
                  <th>Incident</th>
                  <th>Service</th>
                  <th>Severity</th>
                  <th>Status</th>
                  <th>Reported By</th>
                  <th>Created</th>
                </tr>
              </thead>

              <tbody>
                {incidents.map((incident) => {
                  const severityInfo =
                    severityConfig[incident.severity] ||
                    severityConfig.medium;

                  const statusInfo =
                    statusConfig[incident.status] ||
                    statusConfig.open;

                  return (
                    <tr
                      key={incident._id}
                      className="clickable-incident-row"
                      onClick={() =>
                        navigate(`/incidents/${incident._id}`)
                      }
                    >
                      <td className="incident-title-cell">
                        {incident.title}
                      </td>

                      <td>{incident.service || "—"}</td>

                      <td>
                        <span
                          className={`severity-badge ${severityInfo.className}`}
                        >
                          {severityInfo.label}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>

                      <td>
                        {incident.createdBy?.name || "Unknown"}
                      </td>

                      <td>{formatDate(incident.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};

export default Incidents;
