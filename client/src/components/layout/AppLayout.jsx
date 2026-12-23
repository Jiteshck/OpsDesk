
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

const pageDetails = {
  "/": {
    title: "Dashboard",
    subtitle: "Monitor and manage your service incidents."
  },
  "/incidents": {
    title: "All Incidents",
    subtitle: "View, search and manage reported incidents."
  },
  "/incidents/new": {
    title: "Create Incident",
    subtitle: "Report a new service incident."
  }
};

const AppLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const details =
    pageDetails[location.pathname] ||
    (location.pathname.startsWith("/incidents/")
      ? {
          title: "Incident Details",
          subtitle: "Review incident information and activity."
        }
      : {
          title: "OpsDesk",
          subtitle: "Incident management workspace."
        });

  // Close the mobile sidebar whenever the route changes.
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Prevent background scrolling while the mobile sidebar is open.
  useEffect(() => {
    if (!sidebarOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sidebarOpen]);

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="main-area">
        <Header
          title={details.title}
          subtitle={details.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
