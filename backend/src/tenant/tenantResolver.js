import { Tenant } from "../models/Tenant.js";

/**
 * Identify tenant by:
 * 1) Header: x-tenant-id (recommended for local dev)
 * 2) Subdomain: <tenant>.yourdomain.com
 *
 * Attaches: req.tenant
 */
export async function tenantResolver(req, res, next) {
  try {
    const headerName = process.env.TENANT_HEADER || "x-tenant-id";
    const headerTenantId = req.header(headerName);

    let tenantId = headerTenantId;

    // Subdomain fallback (if host is like acme.localhost)
    if (!tenantId) {
      const host = (req.hostname || "").toLowerCase();
      const parts = host.split(".");
      if (parts.length >= 2 && parts[0] !== "www" && parts[0] !== "localhost") {
        tenantId = parts[0];
      } else if (parts.length >= 2 && parts[1] === "localhost") {
        // acme.localhost
        tenantId = parts[0];
      }
    }

    // Some endpoints can be called without tenant (e.g., seed/dev), but for normal usage we enforce
    if (!tenantId && req.path.startsWith("/api")) {
      return res.status(400).json({ error: `Missing tenant. Provide header '${headerName}: <tenantId>'` });
    }

    if (tenantId) {
      const tenant = await Tenant.findOne({ tenantId });
      if (!tenant && req.path.startsWith("/api")) {
        return res.status(404).json({ error: `Tenant '${tenantId}' not found` });
      }
      req.tenant = tenant || { tenantId };
    }

    next();
  } catch (e) {
    next(e);
  }
}
