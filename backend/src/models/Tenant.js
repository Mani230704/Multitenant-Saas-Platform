import mongoose from "mongoose";

const BrandingSchema = new mongoose.Schema({
  primaryColor: { type: String, default: "#6d28d9" }, // violet-ish
  logoUrl: { type: String, default: "" },
  companyName: { type: String, default: "" }
}, { _id: false });

const TenantSchema = new mongoose.Schema({
  tenantId: { type: String, unique: true, index: true, required: true }, // e.g., acme
  orgName: { type: String, required: true },
  branding: { type: BrandingSchema, default: () => ({}) },
  createdAt: { type: Date, default: Date.now }
});

export const Tenant = mongoose.model("Tenant", TenantSchema);
