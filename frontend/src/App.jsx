import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./state/AuthContext.jsx";
import { useTenant } from "./state/TenantContext.jsx";

import Shell from "./components/Shell.jsx";
import TenantSelect from "./pages/TenantSelect.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Usage from "./pages/Usage.jsx";
import Insights from "./pages/Insights.jsx";
import Branding from "./pages/Branding.jsx";

function Protected({ children }) {
  const { isAuthed } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}

function RequireTenant({ children }) {
  const { tenantId } = useTenant();
  if (!tenantId) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<TenantSelect />} />

      <Route path="/login" element={<RequireTenant><Login /></RequireTenant>} />
      <Route path="/register" element={<RequireTenant><Register /></RequireTenant>} />

      <Route path="/app" element={<RequireTenant><Protected><Shell /></Protected></RequireTenant>}>
        <Route index element={<Dashboard />} />
        <Route path="usage" element={<Usage />} />
        <Route path="insights" element={<Insights />} />
        <Route path="admin/branding" element={<Branding />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
