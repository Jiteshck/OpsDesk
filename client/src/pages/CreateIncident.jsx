
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  FileText,
  Server,
  ShieldAlert
} from "lucide-react";

import api from "../services/api";
import { useToast } from "../context/ToastContext";

const CreateIncident = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    service: "",
    severity: "medium"
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.title.trim().length < 5) {
      setError("Title must contain at least 5 characters.");
      return;
    }

    if (!formData.description.trim()) {
      setError("Please provide an incident description.");
      return;
    }

    if (!formData.service.trim()) {
      setError("Please specify the affected service.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/incidents", {
        title: formData.title.trim(),
        description: formData.description.trim(),
        service: formData.service.trim(),
        severity: formData.severity
      });

      const incident = response.data.incident || response.data;

      showToast("Incident created successfully!", "success");

      navigate(`/incidents/${incident._id}`);
    } catch (err) {
      const errorMessage =
        err.response?.data?.message ||
        "Unable to create incident. Please try again.";

      setError(errorMessage);
      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-incident-page">

      <button
        type="button"
        className="back-button"
        onClick={() => navigate("/incidents")}
      >
        <ArrowLeft size={16} />
        Back to incidents
      </button>

      <div className="create-incident-heading">
        <div className="create-incident-heading-icon">
          <ShieldAlert size={23} />
        </div>

        <div>
          <h2>Report a New Incident</h2>
          <p>
            Provide the details of the service issue you want to report.
          </p>
        </div>
      </div>

      <form className="incident-form" onSubmit={handleSubmit}>

        <div className="form-section-heading">
          <FileText size={18} />
          <h3>Incident Information</h3>
        </div>

        <div className="form-field">
          <label htmlFor="title">Incident Title *</label>

          <input
            id="title"
            name="title"
            type="text"
            placeholder="e.g. Payment gateway returning server errors"
            value={formData.title}
            onChange={handleChange}
            minLength={5}
            maxLength={100}
            required
          />

          <span className="field-hint">
            Use a short, descriptive title (5–100 characters).
          </span>
        </div>

        <div className="form-field">
          <label htmlFor="description">Description *</label>

          <textarea
            id="description"
            name="description"
            placeholder="Describe what happened, its impact, and any relevant details..."
            value={formData.description}
            onChange={handleChange}
            rows={5}
            required
          />

        </div>

        <div className="form-field">
          <label htmlFor="service">Affected Service *</label>

          <div className="input-with-icon">
            <Server size={17} />

            <input
              id="service"
              name="service"
              type="text"
              placeholder="e.g. Payment API, Authentication Service"
              value={formData.service}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="severity">Severity *</label>

          <select
            id="severity"
            name="severity"
            value={formData.severity}
            onChange={handleChange}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>

          <span className="field-hint">
            Select the severity based on the impact of the incident.
          </span>
        </div>

        {error && (
          <div className="form-error">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="incident-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/incidents")}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="create-incident-button"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Incident"}
          </button>
        </div>

      </form>
    </div>
  );
};

export default CreateIncident;
