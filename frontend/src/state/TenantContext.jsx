import React from "react";
import axios from "axios";

const TenantContext = React.createContext(null);

export function TenantProvider({ children }) {
  const [tenantId, setTenantId] = React.useState(localStorage.getItem("tenantId") || "");
  const [tenant, setTenant] = React.useState(null);
  const [branding, setBranding] = React.useState(null);

  const api = React.useMemo(() => {
    const instance = axios.create({
      baseURL: import.meta.env.VITE_API_URL || "http://localhost:8080",
      withCredentials: true
    });
    instance.interceptors.request.use((config) => {
      if (tenantId) config.headers["x-tenant-id"] = tenantId;
      return config;
    });
    return instance;
  }, [tenantId]);

  async function loadTenant() {
    if (!tenantId) return;
    const { data } = await api.get("/api/tenant/me");
    setTenant(data);
    setBranding(data.branding);
  }

  React.useEffect(() => {
    if (tenantId) {
      localStorage.setItem("tenantId", tenantId);
      loadTenant().catch(() => {});
    } else {
      localStorage.removeItem("tenantId");
      setTenant(null);
      setBranding(null);
    }
  }, [tenantId]);

  const value = { tenantId, setTenantId, tenant, branding, setBranding, api, reloadTenant: loadTenant };
  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const ctx = React.useContext(TenantContext);
  if (!ctx) throw new Error("useTenant must be used inside TenantProvider");
  return ctx;
}
