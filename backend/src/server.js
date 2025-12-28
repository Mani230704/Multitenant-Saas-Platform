import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";

import dotenv from "dotenv";
import mongoose from "mongoose";

import { tenantResolver } from "./tenant/tenantResolver.js";
import { authInit } from "./auth/passport.js";

import authRoutes from "./routes/auth.routes.js";
import tenantRoutes from "./routes/tenant.routes.js";
import usageRoutes from "./routes/usage.routes.js";
import insightRoutes from "./routes/insights.routes.js";
import uploadRoutes from "./routes/upload.routes.js";

dotenv.config();

const app = express();

app.use(helmet());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
app.use(cors({
  origin: FRONTEND_ORIGIN,
  credentials: true
}));

// Serve local uploads (when S3 not configured)
const localDir = process.env.LOCAL_UPLOAD_DIR || "uploads";
app.use("/static", express.static(path.join(process.cwd(), localDir)));

// Resolve tenant (x-tenant-id header or subdomain)
app.use(tenantResolver);

// Passport JWT
authInit(app);

// Health
app.get("/api/health", (req, res) => res.json({ ok: true, tenant: req.tenant?.tenantId || null }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tenant", tenantRoutes);
app.use("/api/usage", usageRoutes);
app.use("/api/insights", insightRoutes);
app.use("/api/upload", uploadRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || "Server error" });
});

// Start
const PORT = process.env.PORT || 8080;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("✅ MongoDB connected");
    app.listen(PORT, () => console.log(`✅ API running on http://localhost:${PORT}`));
  })
  .catch((e) => {
    console.error("❌ MongoDB connection failed:", e.message);
    process.exit(1);
  });
