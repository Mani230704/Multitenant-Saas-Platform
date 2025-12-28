import { Router } from "express";
import { requireAuth } from "../auth/passport.js";
import { ApiCallLog, PageViewLog, UsageLog } from "../models/UsageLog.js";
import { z } from "zod";

const router = Router();

const UsageSchema = z.object({
  eventType: z.enum(["API_CALL", "PAGE_VIEW"]),
  route: z.string().optional(),
  meta: z.record(z.any()).optional(),
  // API_CALL
  method: z.string().optional(),
  status: z.number().optional(),
  latencyMs: z.number().optional(),
  // PAGE_VIEW
  page: z.string().optional(),
  durationSec: z.number().optional()
});

/** Create a usage event */
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const body = UsageSchema.parse(req.body);
    const tenantId = req.tenant.tenantId;

    let doc;
    if (body.eventType === "API_CALL") {
      doc = await ApiCallLog.create({
        tenantId,
        userId: req.user._id,
        route: body.route || "",
        ip: req.ip,
        meta: body.meta || {},
        method: body.method || "GET",
        status: body.status ?? 200,
        latencyMs: body.latencyMs ?? 0
      });
    } else {
      doc = await PageViewLog.create({
        tenantId,
        userId: req.user._id,
        route: body.route || "",
        ip: req.ip,
        meta: body.meta || {},
        page: body.page || "",
        durationSec: body.durationSec ?? 0
      });
    }

    res.json({ ok: true, id: doc._id });
  } catch (e) {
    next(e);
  }
});

/** Recent usage (tenant-scoped) */
router.get("/recent", requireAuth, async (req, res, next) => {
  try {
    const tenantId = req.tenant.tenantId;
    const items = await UsageLog.find({ tenantId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json({ items });
  } catch (e) {
    next(e);
  }
});

export default router;
