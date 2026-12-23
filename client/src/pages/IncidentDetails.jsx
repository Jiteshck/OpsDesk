
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  AlertCircle,
  Clock3,
  User,
  MessageSquare,
  Send,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Activity,
  Server
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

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

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const IncidentDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [incident, setIncident] = useState(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const fetchIncident = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/incidents/${id}`);

      setIncident(response.data.incident || response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load incident details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchIncident();
  }, [fetchIncident]);

  const handleStatusUpdate = async (newStatus) => {
  try {
    setUpdating(true);
    setError("");

    const response = await api.patch(`/incidents/${id}`, {
      status: newStatus
    });

    setIncident(response.data.incident || response.data);
    await fetchIncident();

    showToast("Incident status updated successfully.", "success");
  } catch (err) {
    const errorMessage =
      err.response?.data?.message ||
      "Unable to update incident status.";

    setError(errorMessage);
    showToast(errorMessage, "error");
  } finally {
    setUpdating(false);
  }
};

  const handleAddComment = async (e) => {
  e.preventDefault();

  if (!comment.trim()) return;

  try {
    setSubmittingComment(true);
    setError("");

    await api.post(`/incidents/${id}/notes`, {
      text: comment.trim()
    });

    setComment("");
    await fetchIncident();

    showToast("Comment added successfully.", "success");
  } catch (err) {
    const errorMessage =
      err.response?.data?.message ||
      "Unable to add comment.";

    setError(errorMessage);
    showToast(errorMessage, "error");
  } finally {
    setSubmittingComment(false);
  }
};

  const handleDelete = async () => {
  const confirmed = window.confirm(
    "Are you sure you want to permanently delete this incident?"
  );

  if (!confirmed) return;

  try {
    setDeleting(true);
    setError("");

    await api.delete(`/incidents/${id}`);

    showToast("Incident deleted successfully.", "success");

    navigate("/incidents", { replace: true });
  } catch (err) {
    const errorMessage =
      err.response?.data?.message ||
      "Unable to delete incident.";

    setError(errorMessage);
    showToast(errorMessage, "error");
    setDeleting(false);
  }
};

  if (loading) {
    return (
      <div className="incident-details-loading">
        <RefreshCw size={20} className="spin" />
        <span>Loading incident details...</span>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="incident-details-error">
        <AlertCircle size={22} />
        <h3>Incident not found</h3>
        <p>{error || "This incident may have been deleted."}</p>
        <button onClick={() => navigate("/incidents")}>
          Back to incidents
        </button>
      </div>
    );
  }

  const severity =
    severityConfig[incident.severity] || severityConfig.medium;

  const status =
    statusConfig[incident.status] || statusConfig.open;

  const creatorId =
    incident.createdBy?._id || incident.createdBy;

  const isCreator =
    creatorId && user &&
    String(creatorId) === String(user._id || user.id);

  const nextStatus =
    incident.status === "open"
      ? "investigating"
      : incident.status === "investigating"
        ? "resolved"
        : incident.status === "resolved"
          ? "investigating"
          : null;

  const notes = [...(incident.notes || [])].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <div className="incident-details-page">

      <button
        className="back-button"
        onClick={() => navigate("/incidents")}
      >
        <ArrowLeft size={16} />
        Back to incidents
      </button>

      {error && (
        <div className="dashboard-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <section className="incident-detail-card">

        <div className="incident-detail-top">
          <div className="incident-detail-icon">
            <Activity size={23} />
          </div>

          <div className="incident-detail-title">
            <span className="dashboard-eyebrow">
              INCIDENT DETAILS
            </span>
            <h2>{incident.title}</h2>
            <span className="incident-id">
              ID: {incident._id}
            </span>
          </div>
        </div>

        <div className="incident-detail-badges">
          <span className={`severity-badge ${severity.className}`}>
            {severity.label} Severity
          </span>

          <span className={`status-badge ${status.className}`}>
            {status.label}
          </span>
        </div>

        <div className="incident-information-grid">

          <div className="incident-information-item">
            <Server size={17} />
            <div>
              <span>Affected Service</span>
              <strong>{incident.service || "—"}</strong>
            </div>
          </div>

          <div className="incident-information-item">
            <User size={17} />
            <div>
              <span>Reported By</span>
              <strong>
                {incident.createdBy?.name || "Unknown"}
              </strong>
            </div>
          </div>

          <div className="incident-information-item">
            <Clock3 size={17} />
            <div>
              <span>Created At</span>
              <strong>{formatDate(incident.createdAt)}</strong>
            </div>
          </div>

          <div className="incident-information-item">
            <CheckCircle2 size={17} />
            <div>
              <span>Resolved At</span>
              <strong>
                {incident.resolvedAt
                  ? formatDate(incident.resolvedAt)
                  : "Not resolved"}
              </strong>
            </div>
          </div>

        </div>

        <div className="incident-description">
          <h3>Description</h3>
          <p>{incident.description}</p>
        </div>

        <div className="incident-actions">

          <div>
            <span className="action-label">Update Status</span>

            {nextStatus && (
              <button
                className="status-update-button"
                disabled={updating}
                onClick={() => handleStatusUpdate(nextStatus)}
              >
                {updating
                  ? "Updating..."
                  : nextStatus === "investigating"
                    ? "Mark as Investigating"
                    : "Mark as Resolved"}
              </button>
            )}

            {incident.status === "resolved" && (
              <span className="reopen-hint">
                You can reopen this incident for investigation.
              </span>
            )}
          </div>

          {isCreator && (
            <button
              className="delete-incident-button"
              disabled={deleting}
              onClick={handleDelete}
            >
              <Trash2 size={16} />
              {deleting ? "Deleting..." : "Delete Incident"}
            </button>
          )}

        </div>

      </section>

      <section className="dashboard-panel incident-timeline-panel">

        <div className="panel-heading">
          <div>
            <h3>Activity Timeline</h3>
            <p>Comments and status changes for this incident</p>
          </div>

          <MessageSquare size={20} />
        </div>

        <form
          className="comment-form"
          onSubmit={handleAddComment}
        >
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write an update or comment..."
            maxLength={2000}
            rows={3}
          />

          <div className="comment-form-footer">
            <span>{comment.length}/2000 characters</span>

            <button
              type="submit"
              className="create-incident-button"
              disabled={submittingComment || !comment.trim()}
            >
              <Send size={15} />
              {submittingComment ? "Posting..." : "Post Comment"}
            </button>
          </div>
        </form>

        <div className="timeline-list">

          {notes.length === 0 ? (
            <div className="table-message">
              No activity recorded yet.
            </div>
          ) : (
            notes.map((note, index) => (
              <div className="timeline-item" key={note._id || index}>

                <div className={`timeline-marker ${note.type}`}>
                  {note.type === "status"
                    ? <Activity size={15} />
                    : <MessageSquare size={15} />}
                </div>

                <div className="timeline-content">
                  <div className="timeline-meta">
                    <strong>
                      {note.author?.name || "System"}
                    </strong>

                    <span>{formatDate(note.createdAt)}</span>
                  </div>

                  <span className="timeline-type">
                    {note.type === "status"
                      ? "Status Update"
                      : "Comment"}
                  </span>

                  <p>{note.text}</p>
                </div>

              </div>
            ))
          )}

        </div>

      </section>

    </div>
  );
};

export default IncidentDetails;
