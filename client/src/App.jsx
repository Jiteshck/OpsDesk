
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import GuestRoute from "./components/GuestRoute";
import AppLayout from "./components/layout/AppLayout";
import PlaceholderPage from "./pages/PlaceholderPage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Incidents from "./pages/Incidents";
import CreateIncident from "./pages/CreateIncident";
import IncidentDetails from "./pages/IncidentDetails";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Routes available only to logged-out users */}
        <Route element={<GuestRoute />}>
          <Route 
            path="/login" 
            element={
              <Login />
            }
          />

          <Route 
            path="/register" 
            element={
              <Register />
            }
          />
        </Route>

        {/* Routes available only to authenticated users */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route 
              path="/" 
                element={
                <Dashboard />
              } 
            />

            <Route
              path="/incidents"
                element={
                  <Incidents />
              }
            />

            <Route
              path="/incidents/new"
                element={
                  <CreateIncident />
              }
            />

            <Route
              path="/incidents/:id"
                element={
                  <IncidentDetails />
              }
            />
          </Route>
        </Route>

        <Route
          path="*"
          element={<PlaceholderPage title="404" description="Page not found." />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
