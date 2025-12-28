import { Router } from "express";
import multer from "multer";
import { requireAuth, requireRole } from "../auth/passport.js";
import { uploadLogo } from "../services/storage/s3.js";
import { Tenant } from "../models/Tenant.js";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } });

/**
 * Upload tenant logo (admin only)
 * Returns logoUrl
 */
router.post("/logo", requireAuth, requireRole("admin"), upload.single("logo"), async (req, res, next) => {
  try {
    const tenantId = req.tenant.tenantId;
    const result = await uploadLogo({ tenantId, file: req.file });

    const tenant = await Tenant.findOneAndUpdate(
      { tenantId },
      { $set: { "branding.logoUrl": result.url } },
      { new: true }
    );

    res.json({ ok: true, logoUrl: tenant.branding.logoUrl, storage: result.storage });
  } catch (e) {
    next(e);
  }
});

export default router;
