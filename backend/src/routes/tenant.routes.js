import { Router } from "express";
import { Tenant } from "../models/Tenant.js";
import { requireAuth, requireRole } from "../auth/passport.js";
import { z } from "zod";

const router = Router();

/** Get current tenant branding (public for selected tenant) */
router.get("/me", async (req, res, next) => {
  try {
    const tenant = await Tenant.findOne({ tenantId: req.tenant.tenantId });
    res.json({
      tenantId: tenant.tenantId,
      orgName: tenant.orgName,
      branding: tenant.branding
    });
  } catch (e) {
    next(e);
  }
});

/** Update branding (admin only) */
const BrandingSchema = z.object({
  primaryColor: z.string().min(4).max(16).optional(),
  companyName: z.string().max(64).optional(),
  logoUrl: z.string().url().optional().or(z.literal(""))
});

router.put("/branding", requireAuth, requireRole("admin"), async (req, res, next) => {
  try {
    const body = BrandingSchema.parse(req.body);
    const tenantId = req.tenant.tenantId;

    const tenant = await Tenant.findOneAndUpdate(
      { tenantId },
      { $set: { "branding.primaryColor": body.primaryColor, "branding.companyName": body.companyName, "branding.logoUrl": body.logoUrl } },
      { new: true }
    );

    res.json({ ok: true, branding: tenant.branding });
  } catch (e) {
    next(e);
  }
});

export default router;
