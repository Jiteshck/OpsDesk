
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Activity,
  ShieldCheck,
  X
} from "lucide-react";

const Sidebar = ({ isOpen, onClose }) => {
  const handleNavigation = () => {
    onClose();
  };

  return (
    <>
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Activity size={23} />
          </div>

          <div>
            <h2>OpsDesk</h2>
            <span>Incident Management</span>
          </div>

          <button
            type="button"
            className="sidebar-close-button"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={21} />
          </button>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-label">WORKSPACE</p>

          <nav className="sidebar-nav">
            <NavLink
              to="/"
              end
              onClick={handleNavigation}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <LayoutDashboard size={19} />
              <span>Dashboard</span>
            </NavLink>

            <NavLink
              to="/incidents"
              onClick={handleNavigation}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <ClipboardList size={19} />
              <span>All Incidents</span>
            </NavLink>

            <NavLink
              to="/incidents/new"
              onClick={handleNavigation}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <PlusCircle size={19} />
              <span>Create Incident</span>
            </NavLink>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-security">
            <ShieldCheck size={20} />
            <div>
              <strong>Secure Workspace</strong>
              <span>Session protected</span>
            </div>
          </div>

          <p className="sidebar-version">OPSDESK - VERSION 1.0</p>
        </div>
      </aside>

      {isOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={onClose}
          aria-label="Close navigation menu"
        />
      )}
    </>
  );
};

export default Sidebar;
